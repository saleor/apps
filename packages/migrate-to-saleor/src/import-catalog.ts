import { err, ok, Result } from "neverthrow";

import {
  AttributeByExternalReferenceDocument,
  AttributeBySlugDocument,
  BulkCreateImportedProductsDocument,
  CategoryBySlugDocument,
  type CountryCode,
  CreateImportAttributeDocument,
  CreateImportCategoryDocument,
  CreateImportChannelDocument,
  CreateImportProductTypeDocument,
  ExistingImportChannelDocument,
  type ProductBulkCreateInput,
  ProductByExternalReferenceDocument,
  ProductTypeBySlugDocument,
  type ProductTypeBySlugQuery,
  UpdateImportProductTypeDocument,
} from "../generated/graphql";
import { checkCatalogSize } from "./catalog-limits";
import { boundedMap } from "./concurrency";
import {
  CatalogConflictError,
  CatalogImportError,
  CatalogMutationError,
  ImportAbortedError,
} from "./errors";
import { hash } from "./hash";
import {
  createSaleorImportClient,
  type CreateSaleorImportClientOptions,
  type SaleorImportClient,
} from "./saleor-client";
import { slugify } from "./slugify";
import {
  type CatalogLimits,
  type DraftCategory,
  type DraftProduct,
  type ImportConcurrencyOptions,
  type ImportProgressEvent,
  type ImportSchemaPolicy,
  type ImportTargetOptions,
  type SaleorCatalogImportResult,
  type SaleorDraftCatalog,
} from "./types";
import { validateDraftCatalog } from "./validate-draft-catalog";

export { CatalogConflictError, CatalogImportError, CatalogMutationError, ImportAbortedError };

type SaleorMutationError = {
  readonly field?: string | null;
  readonly path?: string | null;
  readonly message?: string | null;
  readonly code?: string | null;
};

const DEFAULT_IMPORT_CATEGORY_ID = "category:imported-products";
const DEFAULT_IMPORT_CATEGORY_SLUG = "imported-products";
const DEFAULT_WRITE_CONCURRENCY = 5;
const DEFAULT_READ_CONCURRENCY = 10;
const DEFAULT_BULK_CREATE_BATCH_SIZE = 50;

export type ImportDraftCatalogOptions = {
  limits?: CatalogLimits;
  concurrency?: ImportConcurrencyOptions;
  signal?: AbortSignal;
  onProgress?: (event: ImportProgressEvent) => void;
  target?: ImportTargetOptions;
};

export type ImportCatalogOptions = CreateSaleorImportClientOptions & ImportDraftCatalogOptions;

type ResolvedRuntimeOptions = {
  readConcurrency: number;
  writeConcurrency: number;
  batchSize: number;
  signal?: AbortSignal;
  onProgress?: (event: ImportProgressEvent) => void;
  schemaPolicy: ImportSchemaPolicy;
  target: ImportTargetOptions;
};

const resolveRuntimeOptions = (options?: ImportDraftCatalogOptions): ResolvedRuntimeOptions => ({
  readConcurrency: options?.concurrency?.read ?? DEFAULT_READ_CONCURRENCY,
  writeConcurrency: options?.concurrency?.write ?? DEFAULT_WRITE_CONCURRENCY,
  batchSize: options?.concurrency?.batchSize ?? DEFAULT_BULK_CREATE_BATCH_SIZE,
  signal: options?.signal,
  onProgress: options?.onProgress,
  schemaPolicy: options?.target?.schemaPolicy ?? "create-and-update",
  target: options?.target ?? {},
});

const checkAborted = (signal?: AbortSignal): Result<void, ImportAbortedError> =>
  signal?.aborted ? err(new ImportAbortedError()) : ok(undefined);

const errorMessages = (errors: ReadonlyArray<SaleorMutationError>) =>
  errors
    .map((error) => {
      const location = error.field ?? error.path;
      const message = [error.message, error.code ? `(${error.code})` : undefined]
        .filter(Boolean)
        .join(" ");

      return location ? `${location}: ${message}` : message;
    })
    .filter((message): message is string => Boolean(message))
    .join("; ");

const mutationError = (errors: ReadonlyArray<SaleorMutationError>, fallback: string) =>
  new CatalogMutationError(errorMessages(errors) || fallback);

const richTextDescription = (html: string | undefined) =>
  JSON.stringify({
    time: Date.now(),
    blocks: html
      ? [
          {
            id: "imported-description",
            type: "paragraph",
            data: { text: html },
          },
        ]
      : [],
    version: "2.29.0",
  });

const managedPrivateMetadata = (
  catalog: SaleorDraftCatalog,
  extra: Array<{ key: string; value: string }> = [],
) => [
  { key: "aboard.managed", value: "true" },
  { key: "aboard.connectorId", value: catalog.source.connectorId },
  { key: "aboard.connectorVersion", value: catalog.source.version },
  { key: "aboard.sourceName", value: catalog.source.name },
  { key: "aboard.sourceInstanceId", value: catalog.source.instanceId },
  { key: "aboard.lastImportedAt", value: new Date().toISOString() },
  ...extra,
];

const ensureChannel = async (
  client: SaleorImportClient,
  catalog: SaleorDraftCatalog,
  runtime: ResolvedRuntimeOptions,
): Promise<Result<{ id: string; created: boolean }, CatalogImportError>> => {
  const aborted = checkAborted(runtime.signal);

  if (aborted.isErr()) return err(aborted.error);

  const channelTarget = runtime.target.channel ?? { mode: "create-managed" as const };
  const targetSlug =
    channelTarget.mode === "use-existing" ? channelTarget.slug : catalog.channel.slug;

  runtime.onProgress?.({ phase: "channel", status: "checking", slug: targetSlug });

  const existing = await client.query(ExistingImportChannelDocument, {});

  if (existing.isErr()) {
    return err(existing.error);
  }

  const channel = existing.value.channels?.find((item) => item.slug === targetSlug);

  if (channelTarget.mode === "use-existing") {
    if (!channel) {
      return err(
        new CatalogConflictError(`Target channel "${targetSlug}" does not exist in Saleor.`, {
          resource: "channel",
          identifier: targetSlug,
        }),
      );
    }

    if (channel.currencyCode !== catalog.channel.currencyCode) {
      return err(
        new CatalogConflictError(
          `Existing ${targetSlug} channel uses ${channel.currencyCode}, but import uses ${catalog.channel.currencyCode}.`,
          { resource: "channel", identifier: targetSlug },
        ),
      );
    }

    runtime.onProgress?.({ phase: "channel", status: "reused", slug: targetSlug });

    return ok({ id: channel.id, created: false });
  }

  if (channel) {
    if (channel.privateMetafield !== "true") {
      return err(
        new CatalogConflictError(
          `Channel slug ${catalog.channel.slug} already exists and is not managed by the importer.`,
          { resource: "channel", identifier: catalog.channel.slug },
        ),
      );
    }

    if (channel.currencyCode !== catalog.channel.currencyCode) {
      return err(
        new CatalogConflictError(
          `Existing ${catalog.channel.slug} channel uses ${channel.currencyCode}, but import uses ${catalog.channel.currencyCode}.`,
          { resource: "channel", identifier: catalog.channel.slug },
        ),
      );
    }

    runtime.onProgress?.({ phase: "channel", status: "reused", slug: targetSlug });

    return ok({ id: channel.id, created: false });
  }

  const created = await client.mutation(CreateImportChannelDocument, {
    input: {
      name: catalog.channel.name,
      slug: catalog.channel.slug,
      currencyCode: catalog.channel.currencyCode,
      defaultCountry: (catalog.defaultCountry ?? "US") as CountryCode,
      isActive: true,
      privateMetadata: managedPrivateMetadata(catalog, [{ key: "aboard.channel", value: "true" }]),
    },
  });

  if (created.isErr()) {
    return err(created.error);
  }

  const payload = created.value.channelCreate;

  if (!payload?.channel || payload.errors.length) {
    return err(mutationError(payload?.errors ?? [], "Import channel was not created."));
  }

  runtime.onProgress?.({ phase: "channel", status: "created", slug: targetSlug });

  return ok({ id: payload.channel.id, created: true });
};

type AttributeScope = "product" | "variant";

type AttributeIds = {
  productAttributeIds: Map<string, string>;
  variantAttributeIds: Map<string, string>;
};

const collectAttributeValues = (products: DraftProduct[], scope: AttributeScope) => {
  const values = new Map<string, Set<string>>();

  for (const product of products) {
    const attributes =
      scope === "product"
        ? product.attributes ?? []
        : (product.variants ?? []).flatMap((variant) => variant.attributes ?? []);

    for (const attribute of attributes) {
      if (!values.has(attribute.attribute)) {
        values.set(attribute.attribute, new Set());
      }

      values.get(attribute.attribute)?.add(attribute.value);
    }
  }

  return values;
};

const lookupExistingAttribute = async (
  client: SaleorImportClient,
  {
    name,
    externalReference,
    runtime,
  }: { name: string; externalReference: string; runtime: ResolvedRuntimeOptions },
): Promise<Result<string | null, CatalogImportError>> => {
  const slugOverride = runtime.target.slugOverrides?.attributes?.[name];

  if (slugOverride) {
    const byOverride = await client.query(AttributeBySlugDocument, { slug: slugOverride });

    if (byOverride.isErr()) return err(byOverride.error);
    if (byOverride.value.attribute) return ok(byOverride.value.attribute.id);
  }

  if (runtime.schemaPolicy !== "create-and-update") {
    const byPlainSlug = await client.query(AttributeBySlugDocument, { slug: slugify(name) });

    if (byPlainSlug.isErr()) return err(byPlainSlug.error);
    if (byPlainSlug.value.attribute) return ok(byPlainSlug.value.attribute.id);
  }

  const byRef = await client.query(AttributeByExternalReferenceDocument, { externalReference });

  if (byRef.isErr()) return err(byRef.error);

  return ok(byRef.value.attribute?.id ?? null);
};

const ensureAttribute = async (
  client: SaleorImportClient,
  {
    name,
    values,
    scope,
    runtime,
  }: {
    name: string;
    values: Set<string>;
    scope: AttributeScope;
    runtime: ResolvedRuntimeOptions;
  },
): Promise<Result<{ name: string; id: string; created: boolean }, CatalogImportError>> => {
  const baseSlug = slugify(name);
  const externalReference =
    scope === "variant" ? `aboard:attribute:${baseSlug}` : `aboard:product-attribute:${baseSlug}`;
  const existing = await lookupExistingAttribute(client, { name, externalReference, runtime });

  if (existing.isErr()) {
    return err(existing.error);
  }

  if (existing.value) {
    return ok({ name, id: existing.value, created: false });
  }

  if (runtime.schemaPolicy === "fail-if-missing") {
    return err(
      new CatalogConflictError(`Required ${scope} attribute "${name}" does not exist in Saleor.`, {
        resource: "attribute",
        identifier: runtime.target.slugOverrides?.attributes?.[name] ?? baseSlug,
      }),
    );
  }

  const slug =
    runtime.target.slugOverrides?.attributes?.[name] ??
    (scope === "variant" ? `aboard-${baseSlug}` : `aboard-product-${baseSlug}`);
  const created = await client.mutation(CreateImportAttributeDocument, {
    input: {
      name,
      slug,
      type: "PRODUCT_TYPE",
      inputType: "DROPDOWN",
      isVariantOnly: scope === "variant",
      valueRequired: false,
      externalReference,
      values: [...values].map((value) => ({ name: value })),
    },
  });

  if (created.isErr()) {
    return err(created.error);
  }

  const payload = created.value.attributeCreate;

  if (!payload?.attribute || payload.errors.length) {
    return err(mutationError(payload?.errors ?? [], `Attribute ${name} was not created.`));
  }

  return ok({ name, id: payload.attribute.id, created: true });
};

const ensureAttributes = async (
  client: SaleorImportClient,
  catalog: SaleorDraftCatalog,
  runtime: ResolvedRuntimeOptions,
): Promise<Result<AttributeIds & { created: number }, CatalogImportError>> => {
  const aborted = checkAborted(runtime.signal);

  if (aborted.isErr()) return err(aborted.error);

  const productValues = collectAttributeValues(catalog.products, "product");
  const variantValues = collectAttributeValues(catalog.products, "variant");
  const total = productValues.size + variantValues.size;
  let completed = 0;

  runtime.onProgress?.({ phase: "attributes", completed: 0, total });

  const productResults = Result.combine(
    await boundedMap(
      [...productValues.entries()],
      { concurrency: runtime.writeConcurrency, signal: runtime.signal },
      async ([name, values]) => {
        const result = await ensureAttribute(client, { name, values, scope: "product", runtime });

        completed += 1;
        runtime.onProgress?.({ phase: "attributes", completed, total });

        return result;
      },
    ),
  );

  if (runtime.signal?.aborted) return err(new ImportAbortedError());
  if (productResults.isErr()) return err(productResults.error);

  const variantResults = Result.combine(
    await boundedMap(
      [...variantValues.entries()],
      { concurrency: runtime.writeConcurrency, signal: runtime.signal },
      async ([name, values]) => {
        const result = await ensureAttribute(client, { name, values, scope: "variant", runtime });

        completed += 1;
        runtime.onProgress?.({ phase: "attributes", completed, total });

        return result;
      },
    ),
  );

  if (runtime.signal?.aborted) return err(new ImportAbortedError());
  if (variantResults.isErr()) return err(variantResults.error);

  return ok({
    productAttributeIds: new Map(productResults.value.map((result) => [result.name, result.id])),
    variantAttributeIds: new Map(variantResults.value.map((result) => [result.name, result.id])),
    created: [...productResults.value, ...variantResults.value].filter((result) => result.created)
      .length,
  });
};

const productsByType = (products: DraftProduct[]) => {
  const byType = new Map<string, DraftProduct[]>();

  for (const product of products) {
    const typeName = product.productType?.trim() || "Default";

    byType.set(typeName, [...(byType.get(typeName) ?? []), product]);
  }

  return byType;
};

type ExistingProductTypeNode = NonNullable<
  NonNullable<ProductTypeBySlugQuery["productTypes"]>["edges"][number]["node"]
>;

/**
 * Reused product types keep their attributes; newly seen ones are appended so imported products
 * can set them.
 */
const addMissingProductTypeAttributes = async (
  client: SaleorImportClient,
  {
    typeName,
    productType,
    productAttributeIds,
    variantAttributeIds,
  }: {
    typeName: string;
    productType: ExistingProductTypeNode;
    productAttributeIds: string[];
    variantAttributeIds: string[];
  },
): Promise<Result<void, CatalogImportError>> => {
  const currentProductAttributeIds = (productType.productAttributes ?? []).map(
    (attribute) => attribute.id,
  );
  const currentVariantAttributeIds = (productType.assignedVariantAttributes ?? []).map(
    (assigned) => assigned.attribute.id,
  );
  const nextProductAttributeIds = [
    ...new Set([...currentProductAttributeIds, ...productAttributeIds]),
  ];
  const nextVariantAttributeIds = [
    ...new Set([...currentVariantAttributeIds, ...variantAttributeIds]),
  ];

  if (
    nextProductAttributeIds.length === currentProductAttributeIds.length &&
    nextVariantAttributeIds.length === currentVariantAttributeIds.length
  ) {
    return ok(undefined);
  }

  const updated = await client.mutation(UpdateImportProductTypeDocument, {
    id: productType.id,
    input: {
      productAttributes: nextProductAttributeIds,
      variantAttributes: nextVariantAttributeIds,
    },
  });

  if (updated.isErr()) {
    return err(updated.error);
  }

  const payload = updated.value.productTypeUpdate;

  if (!payload?.productType || payload.errors.length) {
    return err(mutationError(payload?.errors ?? [], `Product type ${typeName} was not updated.`));
  }

  return ok(undefined);
};

const lookupExistingProductType = async (
  client: SaleorImportClient,
  typeName: string,
  runtime: ResolvedRuntimeOptions,
): Promise<
  Result<{ node: ExistingProductTypeNode | undefined; createSlug: string }, CatalogImportError>
> => {
  const slugOverride = runtime.target.slugOverrides?.productTypes?.[typeName];
  const prefixedSlug = `aboard-${slugify(typeName)}`;
  const plainSlug = slugify(typeName);
  const candidateSlugs = slugOverride
    ? [slugOverride]
    : runtime.schemaPolicy === "create-and-update"
    ? [prefixedSlug]
    : [...new Set([plainSlug, prefixedSlug])];

  for (const slug of candidateSlugs) {
    const existing = await client.query(ProductTypeBySlugDocument, { slug });

    if (existing.isErr()) return err(existing.error);

    const node = existing.value.productTypes?.edges[0]?.node;

    if (node) {
      return ok({ node, createSlug: slug });
    }
  }

  return ok({ node: undefined, createSlug: slugOverride ?? prefixedSlug });
};

const ensureProductType = async (
  client: SaleorImportClient,
  {
    typeName,
    products,
    attributeIds,
    runtime,
  }: {
    typeName: string;
    products: DraftProduct[];
    attributeIds: AttributeIds;
    runtime: ResolvedRuntimeOptions;
  },
): Promise<Result<{ typeName: string; id: string; created: boolean }, CatalogImportError>> => {
  const productAttributeIds = [
    ...new Set(
      products.flatMap((product) =>
        (product.attributes ?? [])
          .map((attribute) => attributeIds.productAttributeIds.get(attribute.attribute))
          .filter((id): id is string => id !== undefined),
      ),
    ),
  ];
  const variantAttributeIds = [
    ...new Set(
      products.flatMap((product) =>
        (product.variants ?? []).flatMap((variant) =>
          (variant.attributes ?? [])
            .map((attribute) => attributeIds.variantAttributeIds.get(attribute.attribute))
            .filter((id): id is string => id !== undefined),
        ),
      ),
    ),
  ];
  const lookup = await lookupExistingProductType(client, typeName, runtime);

  if (lookup.isErr()) {
    return err(lookup.error);
  }

  const { node: existingProductType, createSlug } = lookup.value;

  if (existingProductType) {
    if (runtime.schemaPolicy !== "create-and-update") {
      return ok({ typeName, id: existingProductType.id, created: false });
    }

    const synced = await addMissingProductTypeAttributes(client, {
      typeName,
      productType: existingProductType,
      productAttributeIds,
      variantAttributeIds,
    });

    return synced.map(() => ({ typeName, id: existingProductType.id, created: false }));
  }

  if (runtime.schemaPolicy === "fail-if-missing") {
    return err(
      new CatalogConflictError(`Required product type "${typeName}" does not exist in Saleor.`, {
        resource: "productType",
        identifier: createSlug,
      }),
    );
  }

  const created = await client.mutation(CreateImportProductTypeDocument, {
    input: {
      name: typeName,
      slug: createSlug,
      kind: "NORMAL",
      isDigital: false,
      isShippingRequired: true,
      productAttributes: productAttributeIds,
      variantAttributes: variantAttributeIds,
    },
  });

  if (created.isErr()) {
    return err(created.error);
  }

  const payload = created.value.productTypeCreate;

  if (!payload?.productType || payload.errors.length) {
    return err(mutationError(payload?.errors ?? [], `Product type ${typeName} was not created.`));
  }

  return ok({ typeName, id: payload.productType.id, created: true });
};

const ensureProductTypes = async (
  client: SaleorImportClient,
  catalog: SaleorDraftCatalog,
  { attributeIds, runtime }: { attributeIds: AttributeIds; runtime: ResolvedRuntimeOptions },
): Promise<
  Result<{ productTypeIds: Map<string, string>; created: number }, CatalogImportError>
> => {
  const aborted = checkAborted(runtime.signal);

  if (aborted.isErr()) return err(aborted.error);

  const entries = [...productsByType(catalog.products).entries()];
  const total = entries.length;
  let completed = 0;

  runtime.onProgress?.({ phase: "productTypes", completed: 0, total });

  const results = Result.combine(
    await boundedMap(
      entries,
      { concurrency: runtime.writeConcurrency, signal: runtime.signal },
      async ([typeName, products]) => {
        const result = await ensureProductType(client, {
          typeName,
          products,
          attributeIds,
          runtime,
        });

        completed += 1;
        runtime.onProgress?.({ phase: "productTypes", completed, total });

        return result;
      },
    ),
  );

  if (runtime.signal?.aborted) return err(new ImportAbortedError());
  if (results.isErr()) return err(results.error);

  return ok({
    productTypeIds: new Map(results.value.map((result) => [result.typeName, result.id])),
    created: results.value.filter((result) => result.created).length,
  });
};

const findCategoryBySlugAndParent = async (
  client: SaleorImportClient,
  slug: string,
  parentId: string | undefined,
) => {
  const existing = await client.query(CategoryBySlugDocument, { slug });

  return existing.map((data) =>
    (data.categories?.edges ?? [])
      .map((edge) => edge.node)
      .find((category) => (category.parent?.id ?? undefined) === parentId),
  );
};

const createCategory = async (
  client: SaleorImportClient,
  {
    catalog,
    category,
    slug,
    parentId,
  }: {
    catalog: SaleorDraftCatalog;
    category: DraftCategory;
    slug: string;
    parentId: string | undefined;
  },
): Promise<Result<string, CatalogImportError>> => {
  const created = await client.mutation(CreateImportCategoryDocument, {
    input: {
      name: category.name,
      slug,
      privateMetadata: managedPrivateMetadata(catalog, [
        { key: "aboard.category", value: "true" },
        { key: "aboard.sourceId", value: category.id },
      ]),
    },
    parent: parentId,
  });

  if (created.isErr()) {
    return err(created.error);
  }

  const payload = created.value.categoryCreate;

  if (!payload?.category || payload.errors.length) {
    return err(mutationError(payload?.errors ?? [], `Category ${category.name} was not created.`));
  }

  return ok(payload.category.id);
};

const ensureCategories = async (
  client: SaleorImportClient,
  catalog: SaleorDraftCatalog,
  runtime: ResolvedRuntimeOptions,
): Promise<Result<Map<string, string>, CatalogImportError>> => {
  const categoryIds = new Map<string, string>();
  const categories = catalog.categories ?? [];
  const total = categories.length;
  let completed = 0;

  runtime.onProgress?.({ phase: "categories", completed: 0, total });

  // Sequential on purpose: children need the Saleor ID of their parent.
  for (const category of categories) {
    const aborted = checkAborted(runtime.signal);

    if (aborted.isErr()) return err(aborted.error);

    const parentId = category.parentId ? categoryIds.get(category.parentId) : undefined;
    const slug =
      runtime.target.slugOverrides?.categories?.[category.id] ??
      category.slug ??
      slugify(category.name);
    const existing = await findCategoryBySlugAndParent(client, slug, parentId);

    if (existing.isErr()) {
      return err(existing.error);
    }

    if (existing.value) {
      if (
        runtime.schemaPolicy === "create-and-update" &&
        category.id === DEFAULT_IMPORT_CATEGORY_ID &&
        slug === DEFAULT_IMPORT_CATEGORY_SLUG &&
        !parentId &&
        existing.value.privateMetafield !== "true"
      ) {
        return err(
          new CatalogConflictError(
            "Category slug imported-products already exists and is not managed by the importer.",
            { resource: "category", identifier: slug },
          ),
        );
      }

      categoryIds.set(category.id, existing.value.id);
      completed += 1;
      runtime.onProgress?.({ phase: "categories", completed, total });
      continue;
    }

    if (runtime.schemaPolicy === "fail-if-missing") {
      return err(
        new CatalogConflictError(`Required category "${slug}" does not exist in Saleor.`, {
          resource: "category",
          identifier: slug,
        }),
      );
    }

    const created = await createCategory(client, { catalog, category, slug, parentId });

    if (created.isErr()) {
      return err(created.error);
    }

    categoryIds.set(category.id, created.value);
    completed += 1;
    runtime.onProgress?.({ phase: "categories", completed, total });
  }

  return ok(categoryIds);
};

const scopedExternalReference = (
  catalog: SaleorDraftCatalog,
  kind: "product" | "variant",
  sourceId: string,
) => {
  const namespace = hash(`${catalog.source.connectorId}\0${catalog.source.instanceId}`).slice(
    0,
    20,
  );
  const id = sourceId.length <= 160 ? sourceId : hash(sourceId);

  return `aboard:${kind}:${namespace}:${id}`;
};

const productIsAlreadyImported = async (
  client: SaleorImportClient,
  catalog: SaleorDraftCatalog,
  product: DraftProduct,
): Promise<Result<boolean, CatalogImportError>> => {
  const externalReference = scopedExternalReference(catalog, "product", product.id);
  const existing = await client.query(ProductByExternalReferenceDocument, { externalReference });

  if (existing.isErr()) {
    return err(existing.error);
  }

  const existingProduct = existing.value.product;

  if (!existingProduct) {
    return ok(false);
  }

  if (
    existingProduct.managed !== "true" ||
    existingProduct.connectorId !== catalog.source.connectorId ||
    existingProduct.sourceInstanceId !== catalog.source.instanceId
  ) {
    return err(
      new CatalogConflictError(
        `${product.name}: external reference ${externalReference} is already used by a product that is not managed by this source.`,
        { resource: "product", identifier: externalReference },
      ),
    );
  }

  return ok(true);
};

const toAttributeInputs = (
  attributes: DraftProduct["attributes"],
  attributeIdsByName: Map<string, string>,
) =>
  (attributes ?? []).flatMap((attribute) => {
    const id = attributeIdsByName.get(attribute.attribute);

    return id ? [{ id, dropdown: { value: attribute.value } }] : [];
  });

const buildProductInput = ({
  catalog,
  product,
  productTypeId,
  channelId,
  attributeIds,
  categoryIds,
}: {
  catalog: SaleorDraftCatalog;
  product: DraftProduct;
  productTypeId: string;
  channelId: string;
  attributeIds: AttributeIds;
  categoryIds: Map<string, string>;
}): ProductBulkCreateInput => ({
  name: product.name,
  slug: product.slug || slugify(product.name),
  description: richTextDescription(product.description),
  productType: productTypeId,
  category: product.categoryId ? categoryIds.get(product.categoryId) : undefined,
  externalReference: scopedExternalReference(catalog, "product", product.id),
  privateMetadata: managedPrivateMetadata(catalog, [{ key: "aboard.sourceId", value: product.id }]),
  metadata: product.metadata?.map((item) => ({ key: item.attribute, value: item.value })) ?? [],
  attributes: toAttributeInputs(product.attributes, attributeIds.productAttributeIds),
  channelListings: [
    {
      channelId,
      isPublished: product.isPublished ?? true,
      isAvailableForPurchase: product.isAvailableForPurchase ?? product.isPublished ?? true,
      visibleInListings: true,
    },
  ],
  media: product.media?.map((item) => ({
    mediaUrl: item.url,
    ...(item.alt ? { alt: item.alt } : {}),
  })),
  variants: (product.variants ?? []).map((variant) => ({
    name: variant.name ?? product.name,
    sku: variant.sku,
    externalReference: scopedExternalReference(catalog, "variant", variant.id),
    privateMetadata: managedPrivateMetadata(catalog, [
      { key: "aboard.sourceId", value: variant.id },
      { key: "aboard.sourceProductId", value: product.id },
    ]),
    attributes: toAttributeInputs(variant.attributes, attributeIds.variantAttributeIds),
    channelListings:
      variant.price?.currency === catalog.channel.currencyCode
        ? [{ channelId, price: variant.price.amount }]
        : [],
  })),
});

type ProductImportSummary = Pick<
  SaleorCatalogImportResult,
  "createdProducts" | "createdVariants" | "skippedProducts" | "errors" | "failedProducts"
>;

/**
 * Per-product failures are reported in the summary so one bad row doesn't stop the rest of the
 * catalog. Only request failures, aborts, and ownership conflicts stop the import.
 */
const importProducts = async (
  client: SaleorImportClient,
  catalog: SaleorDraftCatalog,
  {
    channelId,
    attributeIds,
    productTypeIds,
    categoryIds,
    runtime,
  }: {
    channelId: string;
    attributeIds: AttributeIds;
    productTypeIds: Map<string, string>;
    categoryIds: Map<string, string>;
    runtime: ResolvedRuntimeOptions;
  },
): Promise<Result<ProductImportSummary, CatalogImportError>> => {
  const aborted = checkAborted(runtime.signal);

  if (aborted.isErr()) return err(aborted.error);

  const result: ProductImportSummary = {
    createdProducts: 0,
    createdVariants: 0,
    skippedProducts: 0,
    errors: [],
    failedProducts: [],
  };
  let checkedCount = 0;

  runtime.onProgress?.({
    phase: "checkingExisting",
    completed: 0,
    total: catalog.products.length,
  });

  const existing = Result.combine(
    await boundedMap(
      catalog.products,
      { concurrency: runtime.readConcurrency, signal: runtime.signal },
      async (product) => {
        const existsResult = (await productIsAlreadyImported(client, catalog, product)).map(
          (exists) => ({
            id: product.id,
            exists,
          }),
        );

        checkedCount += 1;
        runtime.onProgress?.({
          phase: "checkingExisting",
          completed: checkedCount,
          total: catalog.products.length,
        });

        return existsResult;
      },
    ),
  );

  if (runtime.signal?.aborted) return err(new ImportAbortedError());
  if (existing.isErr()) return err(existing.error);

  const existingIds = new Set(existing.value.filter((item) => item.exists).map((item) => item.id));

  result.skippedProducts = existingIds.size;

  const toCreate = catalog.products.filter((product) => !existingIds.has(product.id));
  const batchCount = Math.ceil(toCreate.length / runtime.batchSize);
  let processedToCreate = 0;

  for (let index = 0; index < toCreate.length; index += runtime.batchSize) {
    const batchAborted = checkAborted(runtime.signal);

    if (batchAborted.isErr()) return err(batchAborted.error);

    const batchIndex = Math.floor(index / runtime.batchSize);
    const batch = toCreate.slice(index, index + runtime.batchSize);
    const candidates = batch.flatMap((product) => {
      const productTypeId = productTypeIds.get(product.productType?.trim() || "Default");

      if (!productTypeId) {
        const error = `missing product type ${product.productType ?? "Default"}.`;

        result.errors.push(`${product.name}: ${error}`);
        result.failedProducts.push({ sourceId: product.id, name: product.name, error });

        return [];
      }

      return [
        {
          source: product,
          input: buildProductInput({
            catalog,
            product,
            productTypeId,
            channelId,
            attributeIds,
            categoryIds,
          }),
        },
      ];
    });

    if (candidates.length) {
      const created = await client.mutation(BulkCreateImportedProductsDocument, {
        products: candidates.map((candidate) => candidate.input),
      });

      if (created.isErr()) {
        return err(created.error);
      }

      const payload = created.value.productBulkCreate;

      if (!payload) {
        return err(new CatalogMutationError("Products were not created."));
      }

      if (payload.errors.length) {
        result.errors.push(errorMessages(payload.errors));
      }

      payload.results.forEach((row, resultIndex) => {
        const sourceProduct = candidates[resultIndex].source;

        if (row.errors?.length || !row.product) {
          const error = errorMessages(row.errors ?? []) || "product was not created.";

          result.errors.push(`${sourceProduct.name}: ${error}`);
          result.failedProducts.push({
            sourceId: sourceProduct.id,
            name: sourceProduct.name,
            error,
          });

          return;
        }

        result.createdProducts += 1;
        result.createdVariants += row.product.productVariants?.totalCount ?? 0;
      });
    }

    processedToCreate += batch.length;
    runtime.onProgress?.({
      phase: "creatingProducts",
      batchIndex,
      batchCount,
      completed: processedToCreate,
      total: toCreate.length,
      created: result.createdProducts,
      skipped: result.skippedProducts,
      failed: result.failedProducts.length,
    });
  }

  return ok(result);
};

export const importDraftCatalogToSaleor = async (
  client: SaleorImportClient,
  catalog: SaleorDraftCatalog,
  options?: ImportDraftCatalogOptions,
): Promise<Result<SaleorCatalogImportResult, CatalogImportError>> => {
  const runtime = resolveRuntimeOptions(options);
  const aborted = checkAborted(runtime.signal);

  if (aborted.isErr()) {
    return err(aborted.error);
  }

  runtime.onProgress?.({ phase: "validating" });

  const size = checkCatalogSize(
    catalog.products.length,
    catalog.products.reduce((count, product) => count + (product.variants?.length ?? 0), 0),
    options?.limits,
  );

  if (size.isErr()) {
    return err(size.error);
  }

  const valid = validateDraftCatalog(catalog);

  if (valid.isErr()) {
    return err(valid.error);
  }

  const channel = await ensureChannel(client, catalog, runtime);

  if (channel.isErr()) {
    return err(channel.error);
  }

  const attributes = await ensureAttributes(client, catalog, runtime);

  if (attributes.isErr()) {
    return err(attributes.error);
  }

  const attributeIds = {
    productAttributeIds: attributes.value.productAttributeIds,
    variantAttributeIds: attributes.value.variantAttributeIds,
  };
  const productTypes = await ensureProductTypes(client, catalog, { attributeIds, runtime });

  if (productTypes.isErr()) {
    return err(productTypes.error);
  }

  const categoryIds = await ensureCategories(client, catalog, runtime);

  if (categoryIds.isErr()) {
    return err(categoryIds.error);
  }

  const products = await importProducts(client, catalog, {
    channelId: channel.value.id,
    attributeIds,
    productTypeIds: productTypes.value.productTypeIds,
    categoryIds: categoryIds.value,
    runtime,
  });

  if (products.isErr()) {
    return err(products.error);
  }

  const finalResult: SaleorCatalogImportResult = {
    channel: channel.value,
    createdAttributes: attributes.value.created,
    createdProductTypes: productTypes.value.created,
    ...products.value,
  };

  runtime.onProgress?.({ phase: "completed", result: finalResult });

  return ok(finalResult);
};

export const importCatalog = async (
  catalog: SaleorDraftCatalog,
  options: ImportCatalogOptions,
): Promise<Result<SaleorCatalogImportResult, CatalogImportError>> => {
  const client = createSaleorImportClient({
    saleorApiUrl: options.saleorApiUrl,
    auth: options.auth,
    fetch: options.fetch,
    timeoutMs: options.timeoutMs,
    userAgent: options.userAgent,
    signal: options.signal,
  });

  return importDraftCatalogToSaleor(client, catalog, {
    limits: options.limits,
    concurrency: options.concurrency,
    signal: options.signal,
    onProgress: options.onProgress,
    target: options.target,
  });
};

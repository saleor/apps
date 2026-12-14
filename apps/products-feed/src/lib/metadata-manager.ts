import { EncryptedMetadataManager, type MetadataEntry } from "@saleor/app-sdk/settings-manager";
import { createRotatingDecryptCallback } from "@saleor/apps-shared/key-rotation/rotating-decrypt-callback";
import {
  resolveDecryptFallbacks,
  resolveEncryptKey,
} from "@saleor/apps-shared/secret-key-resolution";
import { BaseError } from "@saleor/errors";
import { type Client } from "urql";

import { env } from "@/env";
import { createLogger } from "@/logger";

import {
  DeleteAppMetadataDocument,
  FetchAppDetailsDocument,
  type FetchAppDetailsQuery,
  UpdateAppMetadataDocument,
} from "../../generated/graphql";

const logger = createLogger("MetadataManager");

/**
 * Saleor answered 404 on its GraphQL endpoint: the instance no longer exists.
 */
export const SaleorInstanceNotFoundError = BaseError.subclass("SaleorInstanceNotFoundError", {
  props: { _brand: "MetadataManager.SaleorInstanceNotFoundError" as const },
});

export async function fetchAllMetadata(client: Client): Promise<MetadataEntry[]> {
  const { error, data } = await client
    .query<FetchAppDetailsQuery>(FetchAppDetailsDocument, {})
    .toPromise();

  if (error?.response?.status === 404) {
    throw new SaleorInstanceNotFoundError("Saleor API responded with 404 Not Found", {
      cause: error,
    });
  }

  if (error) {
    const cause =
      error.networkError?.cause instanceof Error
        ? (error.networkError.cause as NodeJS.ErrnoException)
        : undefined;

    logger.error("[metadata-manager] Failed to fetch app metadata", {
      errorMessage: error.message,
      networkErrorMessage: error.networkError?.message,
      causeCode: cause?.code,
      causeMessage: cause?.message,
    });

    return [];
  }

  return data?.app?.privateMetadata.map((md) => ({ key: md.key, value: md.value })) || [];
}

export async function mutateMetadata(client: Client, metadata: MetadataEntry[]) {
  // to update the metadata, ID is required
  const { error: idQueryError, data: idQueryData } = await client
    .query(FetchAppDetailsDocument, {})
    .toPromise();

  if (idQueryError) {
    throw new Error(
      "Could not fetch the app id. Please check if auth data for the client are valid.",
    );
  }

  const appId = idQueryData?.app?.id;

  if (!appId) {
    throw new Error("Could not fetch the app ID");
  }

  const { error: mutationError, data: mutationData } = await client
    .mutation(UpdateAppMetadataDocument, {
      id: appId,
      input: metadata,
    })
    .toPromise();

  if (mutationError) {
    throw new Error(`Mutation error: ${mutationError.message}`);
  }

  return (
    mutationData?.updatePrivateMetadata?.item?.privateMetadata.map((md) => ({
      key: md.key,
      value: md.value,
    })) || []
  );
}

async function deleteMetadata(
  client: Pick<Client, "mutation" | "query">,
  keys: string[],
): Promise<void> {
  // to update the metadata, ID is required
  const { error: idQueryError, data: idQueryData } = await client
    .query(FetchAppDetailsDocument, {})
    .toPromise();

  if (idQueryError) {
    throw new Error(
      "Could not fetch the app id. Please check if auth data for the client are valid.",
    );
  }

  const appId = idQueryData?.app?.id;

  if (!appId) {
    throw new Error("Could not fetch the app ID");
  }

  const { error } = await client
    .mutation(DeleteAppMetadataDocument, {
      id: appId,
      keys,
    })
    .toPromise();

  if (error) {
    throw new Error("Error during metadata deletion", {
      cause: error,
    });
  }
}

export const createSettingsManager = (client: Client) => {
  const encryptKey = resolveEncryptKey(env);
  const fallbackKeys = resolveDecryptFallbacks(env);

  /*
   * EncryptedMetadataManager gives you interface to manipulate metadata and cache values in memory.
   * We recommend it for production, because all values are encrypted.
   * If your use case require plain text values, you can use MetadataManager.
   */
  return new EncryptedMetadataManager({
    // Secret key should be randomly created for production and set as environment variable
    encryptionKey: encryptKey,
    ...(fallbackKeys.length > 0 && {
      decryptionMethod: createRotatingDecryptCallback(encryptKey, fallbackKeys, logger),
    }),
    fetchMetadata: () => fetchAllMetadata(client),
    mutateMetadata: (metadata) => mutateMetadata(client, metadata),
    deleteMetadata: (keys) => deleteMetadata(client, keys),
  });
};

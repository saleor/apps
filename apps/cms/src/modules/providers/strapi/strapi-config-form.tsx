import { zodResolver } from "@hookform/resolvers/zod";
import { SettingsFieldStack, SettingsSection } from "@saleor/apps-ui-next";
import { Input } from "@saleor/react-hook-form-macaw";
import { useForm } from "react-hook-form";

import { StrapiProviderConfig } from "../../configuration";
import { trpcClient } from "../../trpc/trpc-client";
import { fieldMappingDescription, FieldMappingTable } from "../../ui/field-mapping-table";
import { emptyFieldsMapping } from "../empty-fields-mapping";
import { ProviderConfigForm } from "../provider-config-form";
import { ConfigNameSection, ProviderFormSkeleton } from "../provider-form-sections";

type FormShape = Omit<StrapiProviderConfig.InputShape, "type">;

const PureForm = ({ defaultValues, configId }: { defaultValues: FormShape; configId?: string }) => {
  const form = useForm({
    defaultValues,
    resolver: zodResolver(StrapiProviderConfig.Schema.Input.omit({ type: true })),
  });
  const { control } = form;

  return (
    <ProviderConfigForm
      form={form}
      configId={configId}
      toInput={(values) => ({ ...values, type: "strapi" })}
    >
      <ConfigNameSection />
      <SettingsSection
        title="Connection"
        ownership="channel"
        description="Where the app sends products. Used by every channel connected to this configuration."
      >
        <SettingsFieldStack>
          <Input
            control={control}
            name="url"
            label="API URL"
            helperText="Base API URL, usually without the /api suffix."
            placeholder="https://your-strapi-url.com"
          />
          <Input
            control={control}
            name="authToken"
            type="password"
            label="API token"
            helperText="Needs full access to the content type that stores products."
          />
          <Input
            control={control}
            name="itemType"
            label="Content type"
            placeholder="saleor-products"
            helperText="Plural name of the content type that stores products, e.g. “products”."
          />
        </SettingsFieldStack>
      </SettingsSection>
      <SettingsSection
        title="Fields mapping"
        ownership="channel"
        description={fieldMappingDescription("Strapi")}
      >
        <FieldMappingTable
          providerName="Strapi"
          renderControl={(field) => (
            <Input
              size="small"
              control={control}
              name={`productVariantFieldsMapping.${field}`}
              label="Strapi field"
            />
          )}
        />
      </SettingsSection>
    </ProviderConfigForm>
  );
};

const AddVariant = () => (
  <PureForm
    defaultValues={{
      configName: "",
      authToken: "",
      url: "",
      itemType: "",
      productVariantFieldsMapping: emptyFieldsMapping,
    }}
  />
);

const EditVariant = ({ configId }: { configId: string }) => {
  const { data } = trpcClient.providersConfigs.getOne.useQuery({ id: configId });

  if (!data) {
    return <ProviderFormSkeleton />;
  }

  if (data.type !== "strapi") {
    throw new Error("Trying to fill strapi form with non strapi data");
  }

  return <PureForm configId={configId} defaultValues={data} />;
};

export const StrapiConfigForm = {
  AddVariant,
  EditVariant,
};

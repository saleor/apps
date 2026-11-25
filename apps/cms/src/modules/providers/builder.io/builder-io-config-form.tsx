import { zodResolver } from "@hookform/resolvers/zod";
import { TextLink } from "@saleor/apps-ui";
import { SettingsFieldStack, SettingsSection } from "@saleor/apps-ui-next";
import { Input } from "@saleor/react-hook-form-macaw";
import { useForm } from "react-hook-form";

import { BuilderIoProviderConfig } from "../../configuration";
import { trpcClient } from "../../trpc/trpc-client";
import { fieldMappingDescription, FieldMappingTable } from "../../ui/field-mapping-table";
import { emptyFieldsMapping } from "../empty-fields-mapping";
import { ProviderConfigForm } from "../provider-config-form";
import { ConfigNameSection, ProviderFormSkeleton } from "../provider-form-sections";

type FormShape = Omit<BuilderIoProviderConfig.InputShape, "type">;

const ACCOUNT_SPACE_URL = "https://builder.io/account/space";

const PureForm = ({ defaultValues, configId }: { defaultValues: FormShape; configId?: string }) => {
  const form = useForm({
    defaultValues,
    resolver: zodResolver(BuilderIoProviderConfig.Schema.Input.omit({ type: true })),
  });
  const { control } = form;

  return (
    <ProviderConfigForm
      form={form}
      configId={configId}
      toInput={(values) => ({ ...values, type: "builder.io" })}
    >
      <ConfigNameSection />
      <SettingsSection
        title="Connection"
        ownership="channel"
        description={
          <>
            Both keys are in Builder.io{" "}
            <TextLink href={ACCOUNT_SPACE_URL} newTab>
              account settings
            </TextLink>
            . Used by every channel connected to this configuration.
          </>
        }
      >
        <SettingsFieldStack>
          <Input
            control={control}
            name="privateApiKey"
            type="password"
            label="Private API key"
            helperText="Write API. The app uses it to create, update and delete entries."
          />
          <Input
            control={control}
            name="publicApiKey"
            type="password"
            label="Public API key"
            helperText="Read API. The app uses it to find entries it already created."
          />
          <Input
            control={control}
            name="modelName"
            label="Data model name"
            placeholder="saleor-variant"
            helperText="Structured data model that stores products, e.g. “products”."
          />
        </SettingsFieldStack>
      </SettingsSection>
      <SettingsSection
        title="Fields mapping"
        ownership="channel"
        description={fieldMappingDescription("Builder.io")}
      >
        <FieldMappingTable
          providerName="Builder.io"
          renderControl={(field) => (
            <Input
              size="small"
              control={control}
              name={`productVariantFieldsMapping.${field}`}
              label="Builder.io field"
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
      publicApiKey: "",
      privateApiKey: "",
      modelName: "",
      productVariantFieldsMapping: emptyFieldsMapping,
    }}
  />
);

const EditVariant = ({ configId }: { configId: string }) => {
  const { data } = trpcClient.providersConfigs.getOne.useQuery({ id: configId });

  if (!data) {
    return <ProviderFormSkeleton />;
  }

  if (data.type !== "builder.io") {
    throw new Error("Trying to fill builder.io form with non builder.io data");
  }

  return <PureForm configId={configId} defaultValues={data} />;
};

export const BuilderIoConfigForm = {
  AddVariant,
  EditVariant,
};

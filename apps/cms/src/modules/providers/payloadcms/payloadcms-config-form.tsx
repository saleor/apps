import { zodResolver } from "@hookform/resolvers/zod";
import { TextLink } from "@saleor/apps-ui";
import { SettingsFieldStack, SettingsSection } from "@saleor/apps-ui-next";
import { Input } from "@saleor/react-hook-form-macaw";
import { useForm } from "react-hook-form";

import { PayloadCmsProviderConfig } from "@/modules/configuration/schemas/payloadcms-provider.schema";

import { trpcClient } from "../../trpc/trpc-client";
import { fieldMappingDescription, FieldMappingTable } from "../../ui/field-mapping-table";
import { emptyFieldsMapping } from "../empty-fields-mapping";
import { ProviderConfigForm } from "../provider-config-form";
import { ConfigNameSection, ProviderFormSkeleton } from "../provider-form-sections";

type FormShape = Omit<PayloadCmsProviderConfig.InputShape, "type">;

const PureForm = ({ defaultValues, configId }: { defaultValues: FormShape; configId?: string }) => {
  const form = useForm({
    defaultValues,
    resolver: zodResolver(PayloadCmsProviderConfig.Schema.Input.omit({ type: true })),
  });
  const { control } = form;

  return (
    <ProviderConfigForm
      form={form}
      configId={configId}
      toInput={(values) => ({ ...values, type: "payloadcms" })}
    >
      <ConfigNameSection />
      <SettingsSection
        title="Connection"
        ownership="channel"
        description="Where the app sends products. The app does not check these values, so make sure they are correct."
      >
        <SettingsFieldStack>
          <Input
            control={control}
            name="payloadApiUrl"
            type="url"
            label="API URL"
            helperText="URL of the Payload API. By default it ends with /api."
          />
          <Input
            control={control}
            name="collectionName"
            label="Collection slug"
            helperText="Slug of the collection that stores products, e.g. “saleorVariants”."
          />
        </SettingsFieldStack>
      </SettingsSection>
      <SettingsSection
        title="Authorization"
        ownership="channel"
        description={
          <>
            Payload can require an API key, generated per user. Leave both fields empty if your API
            is open, e.g. in development. See{" "}
            <TextLink href="https://payloadcms.com/docs/authentication/config" newTab>
              Payload authentication docs
            </TextLink>
            .
          </>
        }
      >
        <SettingsFieldStack>
          <Input
            control={control}
            name="authenticatedUserSlug"
            label="Authenticated user slug (optional)"
            placeholder="e.g. apps"
          />
          <Input
            control={control}
            name="authToken"
            type="password"
            label="User API key (optional)"
          />
        </SettingsFieldStack>
      </SettingsSection>
      <SettingsSection
        title="Fields mapping"
        ownership="channel"
        description={fieldMappingDescription("Payload")}
      >
        <FieldMappingTable
          providerName="Payload"
          renderControl={(field) => (
            <Input
              size="small"
              control={control}
              name={`productVariantFieldsMapping.${field}`}
              label="Payload field"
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
      payloadApiUrl: "",
      collectionName: "",
      authenticatedUserSlug: "",
      authToken: "",
      productVariantFieldsMapping: emptyFieldsMapping,
    }}
  />
);

const EditVariant = ({ configId }: { configId: string }) => {
  const { data } = trpcClient.providersConfigs.getOne.useQuery({ id: configId });

  if (!data) {
    return <ProviderFormSkeleton />;
  }

  if (data.type !== "payloadcms") {
    throw new Error("Trying to fill Payload CMS form with non Payload CMS data");
  }

  return <PureForm configId={configId} defaultValues={data} />;
};

export const PayloadCMSConfigForm = {
  AddVariant,
  EditVariant,
};

import { zodResolver } from "@hookform/resolvers/zod";
import { useDashboardNotification } from "@saleor/apps-shared/use-dashboard-notification";
import { SettingsFieldStack, SettingsSection } from "@saleor/apps-ui-next";
import { Button } from "@saleor/macaw-ui";
import { Input, Select } from "@saleor/react-hook-form-macaw";
import { useEffect } from "react";
import { useForm } from "react-hook-form";

import { DatocmsProviderConfig } from "@/modules/configuration/schemas/datocms-provider.schema";

import { trpcClient } from "../../trpc/trpc-client";
import { fieldMappingDescription, FieldMappingTable } from "../../ui/field-mapping-table";
import { emptyFieldsMapping } from "../empty-fields-mapping";
import { ProviderConfigForm } from "../provider-config-form";
import {
  ConfigNameSection,
  FieldMappingPending,
  ProviderFormSkeleton,
} from "../provider-form-sections";

type FormShape = Omit<DatocmsProviderConfig.InputShape, "type">;

/*
 * todo react on token change, refresh mutation
 */
const PureForm = ({ defaultValues, configId }: { defaultValues: FormShape; configId?: string }) => {
  const { notifyError } = useDashboardNotification();

  const form = useForm({
    defaultValues,
    resolver: zodResolver(DatocmsProviderConfig.Schema.Input.omit({ type: true })),
  });
  const { control, getValues, watch, clearErrors, setError } = form;

  const onCredentialsError = () => {
    setError("authToken", { type: "custom", message: "Invalid credentials" });
    notifyError("Error", "Could not fetch models from DatoCMS. Please check your API token.");
  };

  const {
    mutate: fetchContentTypes,
    data: contentTypes,
    isLoading: contentTypesLoading,
  } = trpcClient.datocms.fetchContentTypes.useMutation({
    onSuccess: () => clearErrors("authToken"),
    onError: onCredentialsError,
  });

  const { mutate: fetchContentTypeFields, data: fields } =
    trpcClient.datocms.fetchContentTypeFields.useMutation({
      onSuccess: () => clearErrors("authToken"),
      onError: onCredentialsError,
    });

  const selectedContentType = watch("itemType");

  useEffect(() => {
    if (selectedContentType) {
      fetchContentTypeFields({
        contentTypeID: selectedContentType,
        apiToken: getValues("authToken"),
      });
    }
  }, [selectedContentType, getValues, fetchContentTypeFields]);

  useEffect(() => {
    if (defaultValues.authToken && defaultValues.itemType) {
      fetchContentTypes({ apiToken: defaultValues.authToken });
    }
  }, [defaultValues, fetchContentTypes]);

  return (
    <ProviderConfigForm
      form={form}
      configId={configId}
      toInput={(values) => ({ ...values, type: "datocms" })}
      canSave={!!fields}
    >
      <ConfigNameSection />
      <SettingsSection
        title="Connection"
        ownership="channel"
        description="The app reads your DatoCMS models with this token, then sends products with it."
        headerEnd={
          <Button
            variant="secondary"
            disabled={contentTypesLoading}
            onClick={() => fetchContentTypes({ apiToken: getValues("authToken") })}
          >
            {contentTypes ? "Reload models" : "Load models"}
          </Button>
        }
      >
        <SettingsFieldStack>
          <Input
            control={control}
            name="authToken"
            type="password"
            label="API token"
            helperText="Project → Settings → API tokens → Full-access API token."
          />
          {contentTypes && (
            <Select
              control={control}
              name="itemType"
              label="Model"
              helperText="Model that stores Saleor products. Create one just for Saleor data."
              options={contentTypes.map((item) => ({ label: item.name, value: item.id }))}
            />
          )}
        </SettingsFieldStack>
      </SettingsSection>
      <SettingsSection
        title="Fields mapping"
        ownership="channel"
        description={fieldMappingDescription("DatoCMS")}
      >
        {fields ? (
          <FieldMappingTable
            providerName="DatoCMS"
            renderControl={(field) => (
              <Select
                size="small"
                control={control}
                name={`productVariantFieldsMapping.${field}`}
                label="DatoCMS field"
                options={fields.map((f) => ({ label: f.label, value: f.api_key }))}
              />
            )}
          />
        ) : (
          <FieldMappingPending
            description={
              contentTypes
                ? "Choose a model to map its fields."
                : "Enter the API token and load models to map fields."
            }
          />
        )}
      </SettingsSection>
    </ProviderConfigForm>
  );
};

const AddVariant = () => (
  <PureForm
    defaultValues={{
      configName: "",
      authToken: "",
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

  if (data.type !== "datocms") {
    throw new Error("Trying to fill datocms form with non datocms data");
  }

  return <PureForm configId={configId} defaultValues={data} />;
};

export const DatoCMSConfigForm = {
  AddVariant,
  EditVariant,
};

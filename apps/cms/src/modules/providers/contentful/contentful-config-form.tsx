import { zodResolver } from "@hookform/resolvers/zod";
import { useDashboardNotification } from "@saleor/apps-shared/use-dashboard-notification";
import { TextLink } from "@saleor/apps-ui";
import { SettingsFieldStack, SettingsSection } from "@saleor/apps-ui-next";
import { Button } from "@saleor/macaw-ui";
import { Input, Select } from "@saleor/react-hook-form-macaw";
import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";

import { ContentfulProviderConfig } from "../../configuration/schemas/contentful-provider.schema";
import { trpcClient } from "../../trpc/trpc-client";
import { fieldMappingDescription, FieldMappingTable } from "../../ui/field-mapping-table";
import { emptyFieldsMapping } from "../empty-fields-mapping";
import { ProviderConfigForm } from "../provider-config-form";
import {
  ConfigNameSection,
  FieldMappingPending,
  ProviderFormSkeleton,
} from "../provider-form-sections";

type FormShape = Omit<ContentfulProviderConfig.InputShape, "type">;

/**
 * TODO - when space, token or env changes, refetch queries
 */
const PureForm = ({ defaultValues, configId }: { defaultValues: FormShape; configId?: string }) => {
  const { notifyError } = useDashboardNotification();

  const form = useForm({
    defaultValues,
    resolver: zodResolver(ContentfulProviderConfig.Schema.Input.omit({ type: true })),
  });
  const { control, getValues, setValue, watch, setError, clearErrors } = form;

  const onCredentialsError = (what: string) => {
    setError("authToken", { type: "custom", message: "Invalid credentials" });
    setError("spaceId", { type: "custom", message: "Invalid credentials" });
    notifyError("Error", `Could not fetch ${what} from Contentful. Please check your credentials.`);
  };

  const {
    mutate: fetchContentTypes,
    data: contentTypesData,
    isLoading: contentTypesLoading,
  } = trpcClient.contentful.fetchContentTypesFromApi.useMutation({
    onSuccess(data) {
      // Keep the stored content type on edit; preselect the first one on create.
      if (!getValues("contentId")) {
        setValue("contentId", data.items[0]?.sys.id ?? "");
      }
      clearErrors(["authToken", "spaceId"]);
    },
    onError: () => onCredentialsError("content types"),
  });

  const {
    mutate: fetchEnvironments,
    data: environmentsData,
    isLoading: environmentsLoading,
  } = trpcClient.contentful.fetchEnvironmentsFromApi.useMutation({
    onSuccess(data) {
      if (!getValues("environment")) {
        setValue("environment", data.items[0]?.sys.id ?? "");
      }
      clearErrors(["authToken", "spaceId"]);
    },
    onError: () => onCredentialsError("environments"),
  });

  const selectedContentTypeId = watch("contentId");
  const spaceId = watch("spaceId");

  const availableFields = useMemo(
    () => contentTypesData?.items.find((i) => i.sys.id === selectedContentTypeId)?.fields,
    [selectedContentTypeId, contentTypesData?.items],
  );

  /**
   * On edit the credentials already exist, so load the lists immediately
   */
  useEffect(() => {
    if (defaultValues.authToken && defaultValues.spaceId && defaultValues.environment) {
      fetchContentTypes({
        contentfulSpace: defaultValues.spaceId,
        contentfulToken: defaultValues.authToken,
        contentfulEnv: defaultValues.environment,
      });

      fetchEnvironments({
        contentfulSpace: defaultValues.spaceId,
        contentfulToken: defaultValues.authToken,
      });
    }
  }, [
    defaultValues.authToken,
    defaultValues.spaceId,
    defaultValues.environment,
    fetchContentTypes,
    fetchEnvironments,
  ]);

  const loadEnvironments = () => {
    const values = getValues();

    fetchEnvironments({ contentfulSpace: values.spaceId, contentfulToken: values.authToken });
  };

  const loadContentTypes = () => {
    const values = getValues();

    fetchContentTypes({
      contentfulSpace: values.spaceId,
      contentfulToken: values.authToken,
      contentfulEnv: values.environment,
    });
  };

  return (
    <ProviderConfigForm
      form={form}
      configId={configId}
      toInput={(values) => ({ ...values, type: "contentful" })}
      canSave={!!availableFields}
    >
      <ConfigNameSection />
      <SettingsSection
        title="Connection"
        ownership="channel"
        description="The app reads your Contentful space with these credentials, then sends products with them."
        headerEnd={
          <Button variant="secondary" disabled={environmentsLoading} onClick={loadEnvironments}>
            {environmentsData ? "Reload environments" : "Load environments"}
          </Button>
        }
      >
        <SettingsFieldStack>
          <Input
            control={control}
            name="spaceId"
            label="Space ID"
            helperText={
              <>
                See{" "}
                <TextLink href="https://www.contentful.com/help/find-space-id/" newTab>
                  how to find the space ID
                </TextLink>
                .
              </>
            }
          />
          <Input
            control={control}
            name="authToken"
            type="password"
            label="Content management personal token"
            helperText={
              <>
                See{" "}
                <TextLink href="https://www.contentful.com/help/personal-access-tokens/" newTab>
                  how to generate a token
                </TextLink>
                .
              </>
            }
          />
          {environmentsData && (
            <Select
              control={control}
              name="environment"
              label="Environment"
              helperText={
                <>
                  Manage environments in{" "}
                  <TextLink
                    href={`https://app.contentful.com/spaces/${spaceId}/settings/environments`}
                    newTab
                  >
                    Contentful settings
                  </TextLink>
                  .
                </>
              }
              options={environmentsData.items.map((item) => ({
                // Show alias label when given environment is an alias
                label: item.sys.aliasedEnvironment
                  ? `Alias: ${item.sys.id} (${item.name})`
                  : item.name,
                value: item.sys.id,
              }))}
            />
          )}
        </SettingsFieldStack>
      </SettingsSection>
      <SettingsSection
        title="Content type"
        ownership="channel"
        description="The Contentful content type that stores Saleor products."
        headerEnd={
          environmentsData ? (
            <Button variant="secondary" disabled={contentTypesLoading} onClick={loadContentTypes}>
              {contentTypesData ? "Reload content types" : "Load content types"}
            </Button>
          ) : null
        }
      >
        {contentTypesData ? (
          <SettingsFieldStack>
            <Select
              control={control}
              name="contentId"
              label="Content type"
              options={contentTypesData.items.map((contentType) => ({
                label: contentType.name,
                value: contentType.sys.id,
              }))}
            />
          </SettingsFieldStack>
        ) : (
          <FieldMappingPending
            title="Content types not loaded yet"
            description={
              environmentsData
                ? "Choose an environment and load its content types."
                : "Enter the space ID and token, then load environments."
            }
          />
        )}
      </SettingsSection>
      <SettingsSection
        title="Fields mapping"
        ownership="channel"
        description={fieldMappingDescription("Contentful")}
      >
        {availableFields ? (
          <FieldMappingTable
            providerName="Contentful"
            renderControl={(field) => (
              <Select
                size="small"
                control={control}
                name={`productVariantFieldsMapping.${field}`}
                label="Contentful field"
                options={availableFields.map((f) => ({ label: f.name, value: f.id }))}
              />
            )}
          />
        ) : (
          <FieldMappingPending description="Load content types and choose one to map its fields." />
        )}
      </SettingsSection>
    </ProviderConfigForm>
  );
};

const AddVariant = () => (
  <PureForm
    defaultValues={{
      configName: "",
      spaceId: "",
      authToken: "",
      environment: "",
      contentId: "",
      productVariantFieldsMapping: emptyFieldsMapping,
    }}
  />
);

const EditVariant = ({ configId }: { configId: string }) => {
  const { data } = trpcClient.providersConfigs.getOne.useQuery({ id: configId });

  if (!data) {
    return <ProviderFormSkeleton />;
  }

  if (data.type !== "contentful") {
    throw new Error("Trying to fill contentful form with non contentful data");
  }

  return <PureForm configId={configId} defaultValues={data} />;
};

export const ContentfulConfigForm = {
  AddVariant,
  EditVariant,
};

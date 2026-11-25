import { zodResolver } from "@hookform/resolvers/zod";
import { useDashboardNotification } from "@saleor/apps-shared/use-dashboard-notification";
import { ActionDialog, afterModalSuccess, Callout } from "@saleor/apps-ui-next";
import { Box } from "@saleor/macaw-ui";
import { Select } from "@saleor/react-hook-form-macaw";
import { useForm } from "react-hook-form";

import { ChannelProviderConnectionConfig } from "../configuration";
import { trpcClient } from "../trpc/trpc-client";

const FormSchema = ChannelProviderConnectionConfig.Schema.Input.omit({ providerType: true });

const defaultValues = { channelSlug: "", providerId: "" };

export const AddConnectionDialog = ({ open, onClose }: { open: boolean; onClose(): void }) => {
  const { notifySuccess } = useDashboardNotification();
  const utils = trpcClient.useContext();
  const { data: channels = [] } =
    trpcClient.channelsProvidersConnection.fetchAllChannels.useQuery();
  const { data: providers = [] } = trpcClient.providersConfigs.getAll.useQuery();

  const { control, handleSubmit, reset } = useForm({
    defaultValues,
    resolver: zodResolver(FormSchema),
  });

  const close = () => {
    reset(defaultValues);
    addConnection.reset();
    onClose();
  };

  const addConnection = trpcClient.channelsProvidersConnection.addConnection.useMutation({
    async onSuccess() {
      await utils.channelsProvidersConnection.fetchConnections.invalidate();
      afterModalSuccess({ close, notify: () => notifySuccess("Channel connected") });
    },
  });

  const submit = handleSubmit((values) => {
    const provider = providers.find((p) => p.id === values.providerId);

    if (!provider) {
      return;
    }

    addConnection.mutate({ ...values, providerType: provider.type });
  });

  return (
    <ActionDialog
      open={open}
      title="Connect channel"
      subtitle="Product variant changes in this channel are sent to the chosen CMS configuration."
      confirmButtonLabel="Connect"
      confirmButtonState={addConnection.isLoading ? "loading" : "default"}
      disableClose={addConnection.isLoading}
      onClose={close}
      onConfirm={() => void submit()}
    >
      <Box display="flex" flexDirection="column" gap={4}>
        <Select
          control={control}
          name="channelSlug"
          label="Channel"
          options={channels.map((c) => ({ value: c.slug, label: c.name }))}
        />
        <Select
          control={control}
          name="providerId"
          label="CMS configuration"
          options={providers.map((p) => ({ value: p.id, label: p.configName }))}
        />
        {addConnection.error && (
          <Callout type="error" title="Could not connect the channel">
            {addConnection.error.message}
          </Callout>
        )}
      </Box>
    </ActionDialog>
  );
};

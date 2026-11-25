import { useDashboardNotification } from "@saleor/apps-shared/use-dashboard-notification";
import {
  AsideInfoCard,
  SettingsFieldStack,
  SettingsSection,
  StatusLabel,
} from "@saleor/apps-ui-next";
import { Button, Text } from "@saleor/macaw-ui";
import { useEffect, useRef, useState } from "react";

import { type ChannelProviderConnectionConfig, type ProvidersConfig } from "../configuration";
import { ProvidersResolver } from "../providers/providers-resolver";
import { CmsPageShell } from "../ui/cms-page-shell";
import { useBulkSyncProductsState } from "./use-bulk-sync-products-state";
import { useFetchAllProducts } from "./use-fetch-all-products";
import { VariantsSyncStatusList } from "./variants-sync-status-list";

const UploadStatus = ({ finished, failed }: { finished: boolean; failed: number }) => {
  if (!finished) {
    return (
      <StatusLabel tone="info" live>
        Uploading
      </StatusLabel>
    );
  }

  return failed > 0 ? (
    <StatusLabel tone="warning">Finished with errors</StatusLabel>
  ) : (
    <StatusLabel tone="success">Finished</StatusLabel>
  );
};

type Status = "initial" | "fetching" | "fetched" | "uploading";

export const BulkSyncView = ({
  configuration,
  connection,
}: {
  configuration: ProvidersConfig.AnyFullShape;
  connection: ChannelProviderConnectionConfig.FullShape;
}) => {
  const processor = useRef(ProvidersResolver.createBulkSyncProcessor(configuration));
  const [state, setState] = useState<Status>("initial");
  const { notifySuccess } = useDashboardNotification();

  const { products, finished: saleorProductsFetchFinished } = useFetchAllProducts(
    state === "fetching",
    connection.channelSlug,
  );

  const { productsStatusList, setInitialProducts, setItemStatus, finished } =
    useBulkSyncProductsState();

  useEffect(() => {
    if (finished) {
      notifySuccess("Bulk sync ended", "All products have been synced, please verify results");
    }
  }, [finished, notifySuccess]);

  useEffect(() => {
    if (!saleorProductsFetchFinished) {
      return;
    }

    setInitialProducts(products);
    setState("fetched");
  }, [products, saleorProductsFetchFinished, setInitialProducts]);

  useEffect(() => {
    if (state !== "uploading") {
      return;
    }

    processor.current.uploadProducts(products, {
      onUploadStart({ variantId }) {
        setItemStatus(variantId, "uploading");
      },
      onUploadSuccess({ variantId }) {
        setItemStatus(variantId, "success");
      },
      onUploadError({ variantId }) {
        // User will be notified about the error in the UI
        setItemStatus(variantId, "error");
      },
    });
  }, [state, products, configuration, setItemStatus]);

  const { displayName } = ProvidersResolver.createProviderMeta(configuration.type);
  const variantsCount = productsStatusList?.length ?? 0;
  const uploaded = productsStatusList?.filter((v) => v.status === "success").length ?? 0;
  const failed = productsStatusList?.filter((v) => v.status === "error").length ?? 0;

  return (
    <CmsPageShell
      title="Initial sync"
      back={{ href: "/configuration", title: "CMS" }}
      description={`Send existing products of channel ${connection.channelSlug} to ${configuration.configName} (${displayName}).`}
      aside={
        <AsideInfoCard title="Keep this page open">
          <Text size={2} color="default2">
            The sync runs in your browser. Closing the app or leaving this page stops it; variants
            already uploaded stay in the CMS.
          </Text>
        </AsideInfoCard>
      }
    >
      <SettingsSection
        title="1. Fetch products"
        ownership="channel"
        description="Load every product variant of the channel from Saleor."
        headerEnd={
          state === "initial" ? (
            <Button variant="secondary" onClick={() => setState("fetching")}>
              Fetch products
            </Button>
          ) : state === "fetching" ? (
            <StatusLabel tone="info" live>
              Fetching
            </StatusLabel>
          ) : (
            <StatusLabel tone="success">Fetched</StatusLabel>
          )
        }
      >
        <SettingsFieldStack>
          <Text size={2} color="default2">
            {state === "initial" || state === "fetching"
              ? "Nothing is sent to the CMS in this step."
              : `Fetched ${products.length} products with ${variantsCount} variants.`}
          </Text>
        </SettingsFieldStack>
      </SettingsSection>

      {(state === "fetched" || state === "uploading") && productsStatusList && (
        <SettingsSection
          title="2. Upload to the CMS"
          ownership="channel"
          description={
            state === "fetched"
              ? "Check the variants below, then upload them. Existing entries are updated."
              : `${uploaded} of ${variantsCount} variants uploaded${
                  failed > 0 ? `, ${failed} failed` : ""
                }.`
          }
          headerEnd={
            state === "fetched" ? (
              <Button variant="primary" onClick={() => setState("uploading")}>
                Start upload
              </Button>
            ) : (
              <UploadStatus finished={finished} failed={failed} />
            )
          }
        >
          <VariantsSyncStatusList variants={productsStatusList} />
        </SettingsSection>
      )}
    </CmsPageShell>
  );
};

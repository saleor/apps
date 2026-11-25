import { type NextPage } from "next";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { z } from "zod";

import { BulkSyncView } from "@/modules/bulk-sync/bulk-sync-view";
import { ProviderFormSkeleton } from "@/modules/providers/provider-form-sections";
import { trpcClient } from "@/modules/trpc/trpc-client";
import { CmsPageShell } from "@/modules/ui/cms-page-shell";

const BulkSyncPage: NextPage = () => {
  const { query } = useRouter();
  const id = query["connection-id"] as string | undefined;
  const { push } = useRouter();

  const parsedID = z.string().optional().parse(id);

  const { data: connection, isSuccess: connectionFetched } =
    trpcClient.channelsProvidersConnection.fetchConnection.useQuery(
      {
        id: parsedID ?? "",
      },
      {
        enabled: !!parsedID,
      },
    );

  const { data: provider, isSuccess: providerFetched } =
    trpcClient.providersConfigs.getOne.useQuery(
      {
        id: connection?.providerId ?? "",
      },
      {
        enabled: !!connection,
      },
    );

  const notFound = (providerFetched && !provider) || (connectionFetched && !connection);

  useEffect(() => {
    if (notFound) {
      void push("/404");
    }
  }, [notFound, push]);

  if (!(provider && connection)) {
    return (
      <CmsPageShell title="Initial sync" back={{ href: "/configuration", title: "CMS" }}>
        {!notFound && <ProviderFormSkeleton />}
      </CmsPageShell>
    );
  }

  return <BulkSyncView configuration={provider} connection={connection} />;
};

export default BulkSyncPage;

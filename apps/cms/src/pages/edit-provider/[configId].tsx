import { AsideInfoCard } from "@saleor/apps-ui-next";
import { type NextPage } from "next";
import { useRouter } from "next/router";
import { useEffect, useMemo } from "react";

import { ProviderFormSkeleton } from "@/modules/providers/provider-form-sections";
import { ProvidersResolver } from "@/modules/providers/providers-resolver";
import { trpcClient } from "@/modules/trpc/trpc-client";
import { CmsPageShell } from "@/modules/ui/cms-page-shell";

const EditProviderPage: NextPage = () => {
  const { push, query } = useRouter();
  const configId = query["configId"] as string;

  const { data, isFetched } = trpcClient.providersConfigs.getOne.useQuery(
    { id: configId },
    { enabled: !!configId },
  );

  const provider = useMemo(() => {
    return data ? ProvidersResolver.createProviderMeta(data.type) : null;
  }, [data]);

  const notFound = isFetched && !data;

  useEffect(() => {
    if (notFound) {
      void push("/404");
    }
  }, [notFound, push]);

  // `dynamic()` returns a new component each call; memoize it so a refetch does not remount the form.
  const EditForm = useMemo(
    () => (provider ? ProvidersResolver.getEditProviderFormComponent(provider.type) : null),
    [provider],
  );

  return (
    <CmsPageShell
      title={data?.configName ?? "CMS configuration"}
      back={{ href: "/configuration", title: "CMS" }}
      description={provider ? `${provider.displayName} configuration.` : undefined}
      aside={
        provider?.formSideInfo && (
          <AsideInfoCard title="Good to know">{provider.formSideInfo}</AsideInfoCard>
        )
      }
      withSavebar
    >
      {EditForm ? <EditForm configId={configId} /> : <ProviderFormSkeleton />}
    </CmsPageShell>
  );
};

export default EditProviderPage;

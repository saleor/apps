import { AsideInfoCard } from "@saleor/apps-ui-next";
import { type NextPage } from "next";
import { useRouter } from "next/router";
import { useMemo } from "react";

import { type CMSType } from "@/modules/providers/providers-registry";
import { ProvidersResolver } from "@/modules/providers/providers-resolver";
import { CmsPageShell } from "@/modules/ui/cms-page-shell";

const AddProviderPage: NextPage = () => {
  const { query } = useRouter();

  const provider = useMemo(() => {
    return query.type ? ProvidersResolver.createProviderMeta(query.type as CMSType) : null;
  }, [query.type]);

  // `dynamic()` returns a new component each call; memoize it so a re-render does not remount the form.
  const FormComponent = useMemo(
    () => (provider ? ProvidersResolver.getAddNewProviderFormComponent(provider.type) : null),
    [provider],
  );

  if (!provider || !FormComponent) return null;

  return (
    <CmsPageShell
      title={`New ${provider.displayName} configuration`}
      back={{ href: "/add-provider", title: "Add CMS configuration" }}
      description={`Connect ${provider.displayName}, then map Saleor fields to your content model. After saving, connect channels to it.`}
      aside={
        provider.formSideInfo && (
          <AsideInfoCard title="Good to know">{provider.formSideInfo}</AsideInfoCard>
        )
      }
      withSavebar
    >
      <FormComponent />
    </CmsPageShell>
  );
};

export default AddProviderPage;

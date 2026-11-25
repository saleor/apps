import { SettingsSection } from "@saleor/apps-ui-next";
import { type NextPage } from "next";
import { useRouter } from "next/router";

import { CMSProviders } from "@/modules/providers/providers-registry";
import { CmsPageShell } from "@/modules/ui/cms-page-shell";
import { ProviderLogo } from "@/modules/ui/provider-logo";
import { SettingsList, SettingsListRow } from "@/modules/ui/settings-list";

const AddProviderPage: NextPage = () => {
  const { push } = useRouter();

  return (
    <CmsPageShell
      title="Add CMS configuration"
      back={{ href: "/configuration", title: "CMS" }}
      description="Choose the CMS to sync products to. You can add more configurations later, also for the same CMS."
    >
      <SettingsSection title="CMS" ownership="channel">
        <SettingsList>
          {CMSProviders.map((provider) => (
            <SettingsListRow
              key={provider.type}
              leading={<ProviderLogo src={provider.logoUrl} size="large" />}
              title={provider.displayName}
              subtitle={provider.description}
              onClick={() => void push(`/add-provider/${provider.type}`)}
            />
          ))}
        </SettingsList>
      </SettingsSection>
    </CmsPageShell>
  );
};

export default AddProviderPage;

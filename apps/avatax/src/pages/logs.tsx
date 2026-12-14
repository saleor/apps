import { AppPageShell } from "@saleor/apps-ui-next";

import { LogsBrowser } from "@/modules/client-logs/ui/logs-browser";

const LogsPage = () => (
  <AppPageShell
    title="Logs"
    back={{ href: "/configuration", title: "AvaTax" }}
    description="Look up what the app did by time range, or for one checkout or order."
    data-test-id="avatax-logs-page"
  >
    <LogsBrowser />
  </AppPageShell>
);

export default LogsPage;

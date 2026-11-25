import { LogsBrowser } from "@/modules/client-logs/ui/logs-browser";
import { AvataxPageShell } from "@/modules/ui/avatax-page-shell";

const LogsPage = () => (
  <AvataxPageShell
    title="Logs"
    back={{ href: "/configuration", title: "AvaTax" }}
    description="Look up what the app did by time range, or for one checkout or order."
    data-test-id="avatax-logs-page"
  >
    <LogsBrowser />
  </AvataxPageShell>
);

export default LogsPage;

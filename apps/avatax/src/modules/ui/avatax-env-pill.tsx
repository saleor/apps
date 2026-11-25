import { Pill } from "@saleor/apps-ui-next";

/** Which Avalara environment a configuration talks to. */
export const AvataxEnvPill = ({ isSandbox }: { isSandbox: boolean }) =>
  isSandbox ? (
    <Pill tone="info" tooltip="Requests go to the Avalara sandbox. No transactions are recorded.">
      Sandbox
    </Pill>
  ) : (
    <Pill tone="success" tooltip="Requests go to Avalara production.">
      Production
    </Pill>
  );

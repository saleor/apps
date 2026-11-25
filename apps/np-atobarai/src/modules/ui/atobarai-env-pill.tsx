import { Pill } from "@saleor/apps-ui-next";

/** Which Net Protections environment a configuration talks to. */
export const AtobaraiEnvPill = ({ useSandbox }: { useSandbox: boolean }) =>
  useSandbox ? (
    <Pill tone="info" tooltip="Transactions go to the Net Protections test environment.">
      Sandbox
    </Pill>
  ) : (
    <Pill tone="success" tooltip="Transactions go to Net Protections production.">
      Live
    </Pill>
  );

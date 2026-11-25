import {
  SetupChecklist,
  setupChecklistStyles,
  type SetupChecklistTask,
} from "@saleor/apps-ui-next";
import { Button, useTheme } from "@saleor/macaw-ui";
import clsx from "clsx";
import { useRouter } from "next/router";

import { NEW_CONFIGURATION_PATH } from "../provider-connections/ui/providers-section";
import { trpcClient } from "../trpc/trpc-client";

/** Shown until some channel uses a configuration — the point where Saleor asks AvaTax for taxes. */
export const AvataxSetupCard = () => {
  const { theme } = useTheme();
  const router = useRouter();
  const { data: configurations } = trpcClient.providersConfiguration.getAll.useQuery();
  const { data: channels } = trpcClient.channelsConfiguration.getAll.useQuery();

  if (!configurations || !channels) {
    return null;
  }

  const hasConfig = configurations.length > 0;
  const hasChannel = channels.length > 0;
  const hasMapping = channels.some((channel) => channel.config.providerConnectionId);

  if (hasMapping) {
    return null;
  }

  const tasks: SetupChecklistTask[] = [
    {
      id: "add-config",
      title: "Add an AvaTax configuration",
      description: "Credentials, company code and ship-from address",
      status: hasConfig ? "completed" : "active",
      details:
        "Credentials and the address are verified against Avalara before you can save. Start with sandbox credentials to test checkout.",
      action: hasConfig ? undefined : (
        <Button size="small" onClick={() => void router.push(NEW_CONFIGURATION_PATH)}>
          Add configuration
        </Button>
      ),
    },
    {
      id: "use-app",
      title: "Set a channel to use this app",
      description: "In Configuration → Taxes, choose AvaTax as the tax calculation method",
      status: hasChannel ? "completed" : "active",
    },
    {
      id: "assign",
      title: "Assign a configuration to the channel",
      description: "Pick it in the Channels section below",
      status: hasConfig && hasChannel ? "active" : "locked",
      requirement: hasConfig && hasChannel ? undefined : "Requires both steps above",
    },
  ];

  const done = tasks.filter((task) => task.status === "completed").length;
  const next = tasks.find((task) => task.status === "active");

  return (
    <SetupChecklist
      className={clsx(
        setupChecklistStyles.elevated,
        theme === "defaultDark" && setupChecklistStyles.elevatedDark,
      )}
      title="Finish AvaTax setup"
      progress={{ done, total: tasks.length }}
      tasksSection={{ title: "Required for tax calculation" }}
      tasks={tasks}
      nextUp={next ? `Next up: ${next.title}` : undefined}
      data-test-id="avatax-setup-card"
    />
  );
};

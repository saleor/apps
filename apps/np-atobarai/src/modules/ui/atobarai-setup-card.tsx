import {
  SetupChecklist,
  setupChecklistStyles,
  type SetupChecklistTask,
} from "@saleor/apps-ui-next";
import { Button, useTheme } from "@saleor/macaw-ui";
import clsx from "clsx";

type Props = {
  hasConfig: boolean;
  hasMapping: boolean;
  onAddConfig: () => void;
};

/** Shown until a channel uses a configuration — the point where checkout can offer NP Atobarai. */
export const AtobaraiSetupCard = ({ hasConfig, hasMapping, onAddConfig }: Props) => {
  const { theme } = useTheme();

  const tasks: SetupChecklistTask[] = [
    {
      id: "add-config",
      title: "Add a configuration",
      description: "Merchant code, SP code and Terminal ID from Net Protections",
      status: hasConfig ? "completed" : "active",
      details:
        "Start with a sandbox configuration to test checkout. Add a live one with your production credentials later.",
      action: hasConfig ? undefined : (
        <Button size="small" onClick={onAddConfig}>
          Add configuration
        </Button>
      ),
    },
    {
      id: "assign-channel",
      title: "Assign a JPY channel",
      description: "Pick the configuration in the Channels section below",
      status: !hasConfig ? "locked" : hasMapping ? "completed" : "active",
      requirement: hasConfig ? undefined : "Requires a configuration",
      details: "Channels without a configuration do not offer NP Atobarai at checkout.",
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
      title="Finish NP Atobarai setup"
      progress={{ done, total: tasks.length }}
      tasksSection={{ title: "Required for payments" }}
      tasks={tasks}
      nextUp={next ? `Next up: ${next.title}` : undefined}
      data-test-id="atobarai-setup-card"
    />
  );
};

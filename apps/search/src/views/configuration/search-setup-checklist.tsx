import {
  iconSize,
  SetupChecklist,
  setupChecklistStyles,
  type SetupChecklistTask,
} from "@saleor/apps-ui-next";
import { Button, useTheme } from "@saleor/macaw-ui";
import clsx from "clsx";
import { BookOpen } from "lucide-react";

// `import type`: the router is server-only and must not reach the browser bundle
import type { SyncTypeState } from "../../modules/sync-queue/bulk-sync.router";

export const DOCS_URL = "https://docs.saleor.io/developer/app-store/apps/algolia";

type Props = {
  connected: boolean;
  productSync: SyncTypeState | undefined;
  pageTypesChosen: boolean;
  applyingIndexSettings: boolean;
  onStartProductSync: () => void;
  onApplyIndexSettings: () => void;
};

/** Shown until the app is connected and the catalog went through one full sync. */
export const shouldShowSetupChecklist = ({
  connected,
  productSync,
}: Pick<Props, "connected" | "productSync">) =>
  !connected || productSync?.last?.outcome !== "finished";

export const SearchSetupChecklist = ({
  connected,
  productSync,
  pageTypesChosen,
  applyingIndexSettings,
  onStartProductSync,
  onApplyIndexSettings,
}: Props) => {
  const { theme } = useTheme();
  const productSyncActive = productSync !== undefined && productSync.status !== "idle";

  const tasks: SetupChecklistTask[] = [
    {
      id: "connect",
      title: "Connect Algolia",
      description: "Application ID and Write API Key",
      status: connected ? "completed" : "active",
      details:
        "Saving the keys turns on live updates: from then on, every product change reaches Algolia within about a minute.",
    },
    {
      id: "sync",
      title: "Run a full product sync",
      description: productSyncActive
        ? "Running on the server, you can close the app"
        : "Sends every product that exists today",
      status: connected ? "active" : "locked",
      action: connected ? (
        <Button
          variant="primary"
          size="small"
          type="button"
          disabled={productSync === undefined || productSyncActive}
          onClick={onStartProductSync}
        >
          Start product sync
        </Button>
      ) : undefined,
    },
    {
      // Optional for good: whether settings were applied in Algolia isn't stored anywhere
      id: "index-settings",
      title: "Apply recommended index settings",
      description: "Groups variants into one result and sets searchable fields and filters",
      status: connected ? "optional" : "locked",
      action: connected ? (
        <Button
          variant="secondary"
          size="small"
          type="button"
          disabled={applyingIndexSettings}
          onClick={onApplyIndexSettings}
        >
          Apply settings
        </Button>
      ) : undefined,
    },
    {
      id: "pages",
      title: "Choose page types",
      description: "Only if your storefront searches pages",
      status: pageTypesChosen ? "completed" : "optional",
    },
  ];

  const nextUp = tasks.find((task) => task.status === "active");

  return (
    <SetupChecklist
      className={clsx(
        setupChecklistStyles.elevated,
        theme === "defaultDark" && setupChecklistStyles.elevatedDark,
      )}
      title="Finish Algolia setup"
      progress={{ done: connected ? 1 : 0, total: 2 }}
      tasksSection={{ title: "Required" }}
      tasks={tasks}
      reviewSection={{
        title: "Learn more",
        items: [
          {
            id: "docs",
            icon: <BookOpen size={iconSize.small} />,
            title: "Read the app docs",
            description: "Record format, index names and limits.",
            onClick: () => window.open(DOCS_URL, "_blank", "noopener,noreferrer"),
          },
        ],
      }}
      nextUp={nextUp ? <>Next up: {nextUp.title}</> : undefined}
    />
  );
};

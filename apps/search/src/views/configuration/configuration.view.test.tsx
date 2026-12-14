import { ThemeProvider } from "@saleor/macaw-ui";
import { render, screen } from "@testing-library/react";
import { type ComponentProps, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { ConfigurationView } from "./configuration.view";

// Opens links through the Dashboard's app bridge, which a unit test doesn't have
vi.mock("@saleor/apps-ui", () => ({
  TextLink: ({ children }: { children: ReactNode }) => <a>{children}</a>,
}));

type Props = ComponentProps<typeof ConfigurationView>;

const props: Props = {
  config: undefined,
  pageTypes: [],
  canManagePages: true,
  syncStatus: undefined,
  liveUpdates: true,
  connectionTest: "idle",
  enablingWebhooks: false,
  applyingIndexSettings: false,
  onSave: vi.fn(async () => true),
  onStartSync: vi.fn(),
  onTestConnection: vi.fn(),
  onEnableWebhooks: vi.fn(),
  onApplyIndexSettings: vi.fn(),
};

const withTheme = (viewProps: Props) => (
  <ThemeProvider>
    <ConfigurationView {...viewProps} />
  </ThemeProvider>
);

describe("ConfigurationView", () => {
  it("Renders the form once the config arrives after the first render", () => {
    const { rerender } = render(withTheme(props));

    rerender(
      withTheme({
        ...props,
        config: {
          appConfig: { appId: "APP", secretKeyEnding: "9f2c", indexNamePrefix: "prod" },
          fieldsMapping: { enabledAlgoliaFields: ["media", "attributes"] },
        },
      }),
    );

    expect(screen.getByText("2 of 9 sent")).toBeDefined();
    expect(screen.getByText(/Saved key ends in 9f2c/)).toBeDefined();
  });

  it("Offers a language picker per channel and one for categories and pages", () => {
    render(
      withTheme({
        ...props,
        config: {
          appConfig: { appId: "APP", secretKeyEnding: "9f2c" },
          fieldsMapping: { enabledAlgoliaFields: [] },
          productLanguages: { belgium: ["FR"] },
        },
        channels: [
          { slug: "belgium", name: "Belgium" },
          { slug: "usa", name: "USA" },
        ],
        shopLanguages: [{ code: "FR", language: "French" }],
        translationCallout: <p>Grant translations</p>,
      }),
    );

    expect(screen.getAllByText("Products in Belgium").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Products in USA").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Categories and pages").length).toBeGreaterThan(0);
    expect(screen.getAllByText("French (FR)").length).toBeGreaterThan(0);
    expect(screen.getByText("Grant translations")).toBeDefined();
  });
});

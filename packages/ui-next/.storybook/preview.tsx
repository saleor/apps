import "@saleor/macaw-ui/style";
import "../src/styles/global.css";

import { Box, ThemeProvider, useTheme } from "@saleor/macaw-ui";
import { type Decorator, type Preview } from "@storybook/nextjs-vite";
import { type ReactNode, useEffect } from "react";

type Theme = "defaultLight" | "defaultDark";

/** `ThemeProvider` keeps its theme in state, so a toolbar change is pushed in after mount. */
const ThemeSync = ({ theme, children }: { theme: Theme; children: ReactNode }) => {
  const { setTheme } = useTheme();

  useEffect(() => setTheme(theme), [setTheme, theme]);

  return <>{children}</>;
};

/**
 * Stories render full bleed so the theme background fills the canvas. Components get a padded
 * frame; set `parameters.fullPage` for page-level stories.
 */
const withMacawTheme: Decorator = (Story, context) => {
  const theme = context.globals.theme as Theme;

  return (
    <ThemeProvider defaultTheme={theme}>
      <ThemeSync theme={theme}>
        <Box
          backgroundColor="default1"
          __minHeight="100vh"
          padding={context.parameters.fullPage ? 0 : 6}
        >
          <Story />
        </Box>
      </ThemeSync>
    </ThemeProvider>
  );
};

const preview: Preview = {
  decorators: [withMacawTheme],
  globalTypes: {
    theme: {
      description: "Macaw theme",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "defaultLight", title: "Light" },
          { value: "defaultDark", title: "Dark" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "defaultLight" },
  parameters: {
    layout: "fullscreen",
    nextjs: { router: { pathname: "/configuration" } },
  },
};

export default preview;

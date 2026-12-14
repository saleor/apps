import { Box, Button, Input, Text } from "@saleor/macaw-ui";
import { type Meta, type StoryObj } from "@storybook/nextjs-vite";

import { AsideInfoCard } from "../aside-info-card/aside-info-card";
import { DetailSectionNav } from "../detail-section-nav/detail-section-nav";
import { Savebar } from "../savebar/savebar";
import { SettingsFieldStack, SettingsSection } from "../settings-section/settings-section";
import { AppPageShell } from "./app-page-shell";

const meta = {
  title: "Components/AppPageShell",
  component: AppPageShell,
  parameters: { fullPage: true },
  args: {
    title: "Configuration",
    actions: (
      <Text size={2} as="a" href="https://docs.saleor.io" color="default1">
        Documentation
      </Text>
    ),
    description: "Connect Square accounts and assign them to channels.",
    children: (
      <SettingsSection
        title="Square connections"
        ownership="channel"
        headerEnd={<Button size="small">Add connection</Button>}
      >
        <SettingsFieldStack>
          <Text size={2} color="default2">
            Sections go in the right column.
          </Text>
        </SettingsFieldStack>
      </SettingsSection>
    ),
  },
} satisfies Meta<typeof AppPageShell>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Header with actions, intro copy in the left rail, sections on the right. */
export const Default: Story = {};

/** `aside` stacks below the description in the left rail. */
export const WithAside: Story = {
  args: {
    aside: (
      <AsideInfoCard title="Test vs live mode">
        <Text size={2} color="default2">
          Sandbox connections take test cards only.
        </Text>
      </AsideInfoCard>
    ),
  },
};

/** `back` adds the header link; `savebar` renders below the content and reserves room for it. */
export const WithBackLinkAndSavebar: Story = {
  args: {
    title: "New connection",
    back: { href: "/configuration", title: "Configuration" },
    actions: undefined,
    description: "Paste the access token from the Square Developer Dashboard.",
    savebar: (
      <Savebar>
        <Savebar.Spacer />
        <Savebar.CancelButton>Cancel</Savebar.CancelButton>
        <Savebar.ConfirmButton>Save</Savebar.ConfirmButton>
      </Savebar>
    ),
    children: (
      <SettingsSection title="Square credentials" ownership="channel">
        <SettingsFieldStack>
          <Input label="Connection name" />
          <Input label="Access token" type="password" />
        </SettingsFieldStack>
      </SettingsSection>
    ),
  },
};

/** `back.onClick` returns to a previous view held in app state, e.g. a picker before a wizard. */
export const WithBackButton: Story = {
  args: {
    title: "New import",
    back: { onClick: () => undefined, title: "Product import" },
    actions: undefined,
    description: undefined,
    children: (
      <SettingsSection title="Catalog import">
        <SettingsFieldStack>
          <Input label="Feed URL" />
        </SettingsFieldStack>
      </SettingsSection>
    ),
  },
};

const NAV_SECTIONS = [
  { id: "story-delivery", label: "Delivery" },
  { id: "story-branding", label: "Branding" },
  { id: "story-notifications", label: "Notifications" },
];

/** `nav` puts a section map in the rail; the shell fills the frame so only the sections scroll. */
export const WithSectionNav: Story = {
  args: {
    title: "Customer emails",
    nav: (
      <DetailSectionNav
        items={NAV_SECTIONS}
        activeId="story-delivery"
        onSelect={() => undefined}
        ariaLabel="Settings sections"
      />
    ),
    children: (
      <>
        {NAV_SECTIONS.map((section) => (
          <SettingsSection key={section.id} id={section.id} title={section.label} ownership="shop">
            <SettingsFieldStack>
              <Box __height="24rem">
                <Text size={2} color="default2">
                  The rail stays put while this column scrolls.
                </Text>
              </Box>
            </SettingsFieldStack>
          </SettingsSection>
        ))}
      </>
    ),
  },
};

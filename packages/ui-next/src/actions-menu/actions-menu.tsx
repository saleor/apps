import { Dropdown, List, Text } from "@saleor/macaw-ui";
import { EllipsisVertical, type LucideIcon } from "lucide-react";

import { IconButton } from "../icon-button/icon-button";
import { iconSize, iconStrokeWidthBySize } from "../icons/icon-size";
import styles from "./actions-menu.module.css";

export interface ActionsMenuItem {
  /** Defaults to `label`; set it when two items share a label. */
  id?: string;
  label: string;
  onSelect: () => void;
  /** Lucide icon before the label. Give every item one or none. */
  icon?: LucideIcon;
  disabled?: boolean;
  /** `critical` for destructive actions (Delete, Remove), as Dashboard list menus do. */
  tone?: "default" | "critical";
  "data-test-id"?: string;
}

export interface ActionsMenuProps {
  /** Accessible name of the ⋮ trigger that names what it acts on, e.g. "Actions for Main store". */
  label: string;
  /** Only the actions that apply; don't add disabled placeholders for writes the API doesn't offer. */
  items: ActionsMenuItem[];
  /** Disables the trigger, e.g. while a write is in flight. */
  disabled?: boolean;
  /** On the trigger. */
  "data-test-id"?: string;
}

const MenuItem = ({
  label,
  onSelect,
  icon: Icon,
  disabled = false,
  tone = "default",
  "data-test-id": dataTestId,
}: ActionsMenuItem) => (
  <Dropdown.Item>
    <List.Item
      borderRadius={4}
      paddingX={3}
      paddingY={2}
      onClick={disabled ? undefined : onSelect}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      className={disabled ? styles.itemDisabled : undefined}
      data-test-id={dataTestId}
    >
      <Text
        as="span"
        className={styles.item}
        // A prop, not a class: `Text` sets its own color class, which beats a module class.
        color={disabled ? "defaultDisabled" : tone === "critical" ? "critical1" : undefined}
      >
        {Icon ? (
          <Icon
            size={iconSize.small}
            strokeWidth={iconStrokeWidthBySize.small}
            aria-hidden
            className={styles.icon}
          />
        ) : null}
        {label}
      </Text>
    </List.Item>
  </Dropdown.Item>
);

/**
 * ⋮ overflow menu for the secondary actions of a card or row: a tertiary icon trigger, with the
 * menu aligned to the trigger's end. The primary action stays a visible button next to it.
 */
export const ActionsMenu = ({
  label,
  items,
  disabled = false,
  "data-test-id": dataTestId,
}: ActionsMenuProps): JSX.Element => (
  <Dropdown>
    <Dropdown.Trigger>
      <IconButton
        aria-label={label}
        disabled={disabled}
        data-test-id={dataTestId}
        icon={
          <EllipsisVertical
            size={iconSize.small}
            strokeWidth={iconStrokeWidthBySize.small}
            aria-hidden
          />
        }
      />
    </Dropdown.Trigger>
    <Dropdown.Content align="end">
      <List padding={2} borderRadius={4} boxShadow="defaultOverlay" backgroundColor="default1">
        {items.map((item) => (
          <MenuItem key={item.id ?? item.label} {...item} />
        ))}
      </List>
    </Dropdown.Content>
  </Dropdown>
);

ActionsMenu.displayName = "ActionsMenu";

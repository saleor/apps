import { ActionDialog } from "@saleor/apps-ui-next";
import { Text } from "@saleor/macaw-ui";
import { type ReactNode } from "react";

/**
 * Confirmation dialog for the destructive actions (anonymizing orders and
 * deleting customers). These operations are irreversible, so they must not run
 * directly on click - the user has to confirm in this modal first.
 */
export const ConfirmationModal = ({
  open,
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) => (
  <ActionDialog
    open={open}
    variant="delete"
    title={title}
    confirmButtonLabel={confirmLabel}
    onClose={onCancel}
    onConfirm={onConfirm}
  >
    <Text size={2} color="default2">
      {description}
    </Text>
  </ActionDialog>
);

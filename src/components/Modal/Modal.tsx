import type { ReactNode } from 'react';
import { DismissibleDialog } from '../DialogFrame/DismissibleDialog.js';

export interface ModalProps {
  open: boolean;
  /**
   * Called on Escape, the close button or a click outside. A click outside does
   * nothing once a field has changed.
   */
  onClose: () => void;
  /**
   * Set it to false when closing loses something that can't be shown again,
   * such as a new API key.
   */
  closeOnOutsideClick?: boolean;
  title: ReactNode;
  /** One line under the title, such as what the change affects. */
  description?: ReactNode;
  /** Usually a Cancel button followed by the main action. */
  footer?: ReactNode;
  children?: ReactNode;
}

export function Modal(props: ModalProps) {
  return <DismissibleDialog kind="modal" {...props} />;
}

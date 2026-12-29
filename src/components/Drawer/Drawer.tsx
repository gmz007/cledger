import type { ReactNode } from 'react';
import { DismissibleDialog } from '../DialogFrame/DismissibleDialog.js';

export interface DrawerProps {
  open: boolean;
  /**
   * Called on Escape, the close button or a click outside. A click outside does
   * nothing once a field has changed.
   */
  onClose: () => void;
  title: ReactNode;
  /** A small line above the title, such as the ID of the record. */
  description?: ReactNode;
  /** The actions, which stay in view while the content scrolls. */
  footer?: ReactNode;
  children?: ReactNode;
}

export function Drawer(props: DrawerProps) {
  return <DismissibleDialog kind="drawer" {...props} />;
}

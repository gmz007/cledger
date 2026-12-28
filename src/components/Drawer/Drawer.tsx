import type { ReactNode } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { DialogFrame } from '../DialogFrame/DialogFrame.js';

export interface DrawerProps {
  open: boolean;
  /** Called on Escape, the close button or a click outside. */
  onClose: () => void;
  title: ReactNode;
  /** A small line above the title, such as the ID of the record. */
  description?: ReactNode;
  /** The actions, which stay in view while the content scrolls. */
  footer?: ReactNode;
  children?: ReactNode;
}

export function Drawer({ open, onClose, ...frame }: DrawerProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogFrame kind="drawer" {...frame} />
    </Dialog.Root>
  );
}

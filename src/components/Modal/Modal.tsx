import type { ReactNode } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { DialogFrame } from '../DialogFrame/DialogFrame.js';

export interface ModalProps {
  open: boolean;
  /** Called on Escape, the close button or a click outside. */
  onClose: () => void;
  title: ReactNode;
  /** One line under the title, such as what the change affects. */
  description?: ReactNode;
  /** Usually a Cancel button followed by the main action. */
  footer?: ReactNode;
  children?: ReactNode;
}

export function Modal({ open, onClose, ...frame }: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogFrame kind="modal" {...frame} />
    </Dialog.Root>
  );
}

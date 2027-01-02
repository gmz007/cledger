import { useEffect, useRef } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { DialogFrame, type DialogFrameProps } from './DialogFrame.js';

interface DismissibleDialogProps extends Omit<DialogFrameProps, 'onBeforeUse'> {
  open: boolean;
  onClose: () => void;
  closeOnOutsideClick?: boolean;
}

/**
 * What Modal and Drawer share. A click outside closes it, unless that would
 * lose something the person has filled in.
 */
export function DismissibleDialog({
  open,
  onClose,
  closeOnOutsideClick = true,
  ...frame
}: DismissibleDialogProps) {
  const firstValues = useRef(new Map<Element, string>());

  useEffect(() => {
    if (!open) firstValues.current.clear();
  }, [open]);

  // Again on each use, as fields can be added while it is open.
  function rememberFirstValues(dialog: HTMLElement) {
    for (const field of dialog.querySelectorAll(fields)) {
      if (!firstValues.current.has(field)) {
        firstValues.current.set(field, valueOf(field));
      }
    }
  }

  const hasChanges = () =>
    [...firstValues.current].some(([field, first]) => valueOf(field) !== first);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(_open, { reason }) => {
        const staysOpen = !closeOnOutsideClick || hasChanges();
        if (reason === 'outside-press' && staysOpen) return;
        onClose();
      }}
    >
      <DialogFrame onBeforeUse={rememberFirstValues} {...frame} />
    </Dialog.Root>
  );
}

const fields =
  'input, textarea, select, [role="combobox"], [role="radio"], [data-row-keys]';

function valueOf(field: Element) {
  // FieldRows, where adding or removing a row is a change too.
  const rowKeys = field.getAttribute('data-row-keys');
  if (rowKeys !== null) return rowKeys;
  // Select, DatePicker and RadioGroup are buttons without a value.
  if (field instanceof HTMLButtonElement) {
    return `${field.textContent} ${field.getAttribute('aria-checked')}`;
  }
  const { value, checked } = field as HTMLInputElement;
  return `${value} ${checked}`;
}

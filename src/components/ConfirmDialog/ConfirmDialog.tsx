import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { AlertDialog } from '@base-ui/react/alert-dialog';
import { Button } from '../Button/Button.js';
import { DialogFrame } from '../DialogFrame/DialogFrame.js';
import { Field } from '../Field/Field.js';
import { Input } from '../Input/Input.js';
import styles from './ConfirmDialog.module.scss';

export interface ConfirmDialogProps {
  open: boolean;
  /** Called on Escape, Cancel or the close button. */
  onClose: () => void;
  /** Called on the confirm button. Closing the dialog is up to you. */
  onConfirm: () => void;
  title: ReactNode;
  /** The record it affects, such as its ID and name. */
  description?: ReactNode;
  /** The consequence people must not miss. */
  warning?: { title: ReactNode; description?: ReactNode };
  /** What is affected, one line each. */
  impact?: {
    title: ReactNode;
    items: readonly { label: string; value: ReactNode }[];
  };
  /** Text to type exactly, such as the record's name, before confirming. */
  confirmText?: string;
  /** Says what `confirmText` is. */
  confirmTextLabel?: ReactNode;
  /** The action, as a verb: "Delete account". */
  confirmLabel: ReactNode;
  /** Blocks confirming, such as while the request runs. */
  confirmDisabled?: boolean;
  /** More fields, after the others. */
  children?: ReactNode;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  warning,
  impact,
  confirmText,
  confirmTextLabel = 'Type the name to confirm',
  confirmLabel,
  confirmDisabled = false,
  children,
}: ConfirmDialogProps) {
  const formId = useId();
  const [typedText, setTypedText] = useState('');
  const matches = confirmText === undefined || typedText === confirmText;

  function confirm(event: FormEvent) {
    event.preventDefault();
    // React passes this on to a form around the dialog in the code, even though
    // the dialog isn't inside it on the page.
    event.stopPropagation();
    onConfirm();
  }

  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(next) => !next && onClose()}
      // Starts empty the next time.
      onOpenChangeComplete={(next) => !next && setTypedText('')}
    >
      <DialogFrame
        kind="confirm"
        title={title}
        description={description}
        footer={
          <>
            <Button onClick={onClose}>Cancel</Button>
            {/* While disabled, it also stops Enter from submitting the form. */}
            <Button
              type="submit"
              form={formId}
              variant="destructive"
              disabled={!matches || confirmDisabled}
            >
              {confirmLabel}
            </Button>
          </>
        }
      >
        <form id={formId} onSubmit={confirm}>
          {warning && (
            <div className={styles.warning}>
              <div>
                <div className={styles.warningTitle}>{warning.title}</div>
                {warning.description}
              </div>
            </div>
          )}
          {impact && (
            <div>
              <div className={styles.impactTitle}>{impact.title}</div>
              <dl className={styles.impact}>
                {impact.items.map(({ label, value }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          {confirmText !== undefined && (
            <Field
              label={confirmTextLabel}
              help={
                <>
                  Type <strong>{confirmText}</strong> exactly, including
                  capitals.
                </>
              }
              required
            >
              <Input
                autoComplete="off"
                spellCheck={false}
                value={typedText}
                onChange={(event) => setTypedText(event.target.value)}
              />
            </Field>
          )}
          {children}
        </form>
      </DialogFrame>
    </AlertDialog.Root>
  );
}

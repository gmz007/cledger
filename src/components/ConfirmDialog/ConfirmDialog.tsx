import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { AlertDialog } from '@base-ui/react/alert-dialog';
import { Button } from '../Button/Button.js';
import { DescriptionList } from '../DescriptionList/DescriptionList.js';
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
  textToType?: string;
  /** Says what `textToType` is. */
  textToTypeLabel?: ReactNode;
  /** The action, as a verb: "Delete account". */
  confirmLabel: ReactNode;
  /** Blocks confirming, such as while a field in `children` is empty. */
  confirmDisabled?: boolean;
  /** Shows that the action is running, and blocks confirming again. */
  confirmLoading?: boolean;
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
  textToType,
  textToTypeLabel = 'Type the name to confirm',
  confirmLabel,
  confirmDisabled = false,
  confirmLoading = false,
  children,
}: ConfirmDialogProps) {
  const formId = useId();
  const [typedText, setTypedText] = useState('');
  const matches = textToType === undefined || typedText === textToType;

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
            {/* While disabled or loading, it also stops Enter from submitting the form. */}
            <Button
              type="submit"
              form={formId}
              variant="destructive"
              disabled={!matches || confirmDisabled}
              loading={confirmLoading}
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
              <DescriptionList
                layout="rows"
                items={impact.items.map((item) => ({ ...item, mono: true }))}
              />
            </div>
          )}
          {textToType !== undefined && (
            <Field
              label={textToTypeLabel}
              help={
                <>
                  Type <strong>{textToType}</strong> exactly, including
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

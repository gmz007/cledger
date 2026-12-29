import type { ReactNode } from 'react';
import { Field as BaseField } from '@base-ui/react/field';
import { classNames } from '../classNames.js';
import { ErrorText } from '../ErrorText/ErrorText.js';
import styles from './Field.module.scss';

export interface FieldProps {
  label: ReactNode;
  /** Guidance below the control. An error or warning takes its place. */
  help?: ReactNode;
  /** What is wrong. Also marks the control as invalid. */
  error?: ReactNode;
  /** A problem that doesn't stop the form from saving. */
  warning?: ReactNode;
  /** Shows the "Required" marker. Checking the value is up to the form. */
  required?: boolean;
  className?: string;
  /** One form control, such as an Input, Select or DatePicker. */
  children: ReactNode;
}

export function Field({
  label,
  help,
  error,
  warning,
  required,
  className,
  children,
}: FieldProps) {
  return (
    <BaseField.Root
      invalid={Boolean(error)}
      className={classNames(styles.field, className)}
    >
      {/* The marker is part of the label so that screen readers announce it. */}
      <BaseField.Label className={styles.label}>
        <span>{label}</span>
        {required && <span className={styles.required}> Required</span>}
      </BaseField.Label>
      {children}
      <ErrorText>
        {error && (
          <BaseField.Error match render={<span />}>
            {error}
          </BaseField.Error>
        )}
      </ErrorText>
      {!error && (warning || help) && (
        <BaseField.Description
          className={warning ? styles.warning : styles.help}
        >
          {warning || help}
        </BaseField.Description>
      )}
    </BaseField.Root>
  );
}

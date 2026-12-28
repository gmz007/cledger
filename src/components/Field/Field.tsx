import type { ReactNode } from 'react';
import { Field as BaseField } from '@base-ui/react/field';
import { classNames } from '../classNames.js';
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
  /** One Input, Textarea or Select. */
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
      {/* Always here, so that screen readers read out an error added to it. They
          finish the name of the next field first, as it isn't an alert. */}
      <div className={styles.errorArea} aria-live="polite">
        {error && (
          <BaseField.Error match className={styles.error}>
            {error}
          </BaseField.Error>
        )}
      </div>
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

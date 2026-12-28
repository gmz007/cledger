import type { ReactNode } from 'react';
import styles from './ErrorText.module.scss';

/**
 * The place for a control's error, below it. Always render it, also without an
 * error: screen readers only read out what is added to a place they know. They
 * finish the name of the next field first, as it isn't an alert.
 */
export function ErrorText({ children }: { children: ReactNode }) {
  return (
    <span className={styles.error} aria-live="polite">
      {children}
    </span>
  );
}

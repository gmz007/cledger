import type { ReactNode } from 'react';
import { classNames } from '../classNames.js';
import styles from './StateMessage.module.scss';

interface StateMessageProps {
  kind: 'empty' | 'no-results' | 'error';
  title: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  footnote?: ReactNode;
}

/** The centred message shared by EmptyState and ErrorState. */
export function StateMessage({
  kind,
  title,
  children,
  actions,
  footnote,
}: StateMessageProps) {
  return (
    <div className={styles.state} role={kind === 'error' ? 'alert' : undefined}>
      {kind !== 'no-results' && (
        <div
          className={classNames(styles.mark, kind === 'error' && styles.error)}
          aria-hidden="true"
        >
          {kind === 'error' ? '!' : '–'}
        </div>
      )}
      <div>
        <div className={styles.title}>{title}</div>
        {children && <div className={styles.description}>{children}</div>}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
      {footnote && <div className={styles.footnote}>{footnote}</div>}
    </div>
  );
}

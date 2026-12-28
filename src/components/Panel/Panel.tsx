import { useId, type ReactNode } from 'react';
import { classNames } from '../classNames.js';
import styles from './Panel.module.scss';

export interface PanelProps {
  title?: ReactNode;
  /** The right of the header, for a short note or buttons. */
  extra?: ReactNode;
  /** Marks a panel of actions that remove something. */
  danger?: boolean;
  /**
   * Takes the content to the edges, for a Table. A line divides each part from
   * the next, so that filters can go above it and a Pagination below.
   */
  flush?: boolean;
  children: ReactNode;
}

export function Panel({ title, extra, danger, flush, children }: PanelProps) {
  const titleId = useId();

  return (
    <section
      className={styles.panel}
      aria-labelledby={title ? titleId : undefined}
    >
      {(title || extra) && (
        <div className={styles.header}>
          <h2
            id={titleId}
            className={classNames(styles.title, danger && styles.danger)}
          >
            {title}
          </h2>
          {extra && <div className={styles.extra}>{extra}</div>}
        </div>
      )}
      <div className={flush ? styles.flush : styles.body}>{children}</div>
    </section>
  );
}

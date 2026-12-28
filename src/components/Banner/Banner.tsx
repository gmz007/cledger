import type { ReactNode } from 'react';
import { classNames } from '../classNames.js';
import type { Status } from '../status.js';
import styles from './Banner.module.scss';

export interface BannerProps {
  title: ReactNode;
  status?: Status;
  /** The details, below the title. */
  description?: ReactNode;
  /** Buttons at the right. */
  actions?: ReactNode;
}

/** States something about the whole page, and stays while it is true. */
export function Banner({
  title,
  status = 'neutral',
  description,
  actions,
}: BannerProps) {
  return (
    <div
      className={classNames(styles.banner, styles[status])}
      // Read out when it appears. Errors interrupt, the rest wait their turn.
      role={status === 'error' ? 'alert' : 'status'}
    >
      <div className={styles.text}>
        <div className={styles.title}>{title}</div>
        {description && <div className={styles.description}>{description}</div>}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  );
}

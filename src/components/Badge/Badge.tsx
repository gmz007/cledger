import type { ReactNode } from 'react';
import { classNames } from '../classNames.js';
import { showFullText } from '../showFullText.js';
import type { Status } from '../status.js';
import styles from './Badge.module.scss';

export type BadgeStatus = Status | 'draft';

export interface BadgeProps {
  /** The colour. `draft` is for records that aren't in use yet. */
  status?: BadgeStatus;
  /** The name of the status, such as "Active". */
  children: ReactNode;
}

export function Badge({ status = 'neutral', children }: BadgeProps) {
  return (
    <span className={classNames(styles.badge, styles[status])}>
      <span className={styles.text} onMouseEnter={showFullText}>
        {children}
      </span>
    </span>
  );
}

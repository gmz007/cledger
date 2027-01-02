import type { ReactNode } from 'react';
import { classNames } from '../classNames.js';
import { isEmpty } from '../isEmpty.js';
import styles from './DescriptionList.module.scss';

export interface DescriptionListItem {
  label: string;
  /** Shows a dash when there is none. */
  value: ReactNode;
  /** Uses the monospaced font, for numbers, IDs and times. */
  mono?: boolean;
  /** Makes the item stand out as the sum of the others. For `rows` only. */
  total?: boolean;
}

export interface DescriptionListProps {
  items: readonly DescriptionListItem[];
  /**
   * `columns` puts each value below its label, in as many columns as fit.
   * `rows` puts it at the right of its label, for amounts that add up.
   */
  layout?: 'columns' | 'rows';
}

/** The names and values of a record. */
export function DescriptionList({
  items,
  layout = 'columns',
}: DescriptionListProps) {
  return (
    <dl className={classNames(styles.list, styles[layout])}>
      {items.map(({ label, value, mono, total }, index) => (
        <div key={index} className={total ? styles.total : undefined}>
          <dt>{label}</dt>
          <dd className={mono ? styles.mono : undefined}>
            {isEmpty(value) ? <span className={styles.none}>—</span> : value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

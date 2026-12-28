import type { ReactNode } from 'react';
import { classNames } from '../classNames.js';
import styles from './StatTiles.module.scss';

export interface StatTile {
  label: string;
  /** The number, formatted, such as "18,411" or "$4.82M". */
  value: ReactNode;
  /** A line below the number, such as "+412 this month". */
  detail?: ReactNode;
  /** Whether the change in `detail` is good news, which sets its colour. */
  trend?: 'good' | 'bad';
}

export interface StatTilesProps {
  items: readonly StatTile[];
}

/** A row of headline numbers. In a narrow space they go two to a row. */
export function StatTiles({ items }: StatTilesProps) {
  return (
    <div className={styles.container}>
      <dl className={styles.tiles}>
        {items.map(({ label, value, detail, trend }) => (
          <div key={label} className={styles.tile}>
            <dt className={styles.label}>{label}</dt>
            <dd className={styles.value}>{value}</dd>
            {detail && (
              <dd className={classNames(styles.detail, trend && styles[trend])}>
                {detail}
              </dd>
            )}
          </div>
        ))}
      </dl>
    </div>
  );
}

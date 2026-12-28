import { classNames } from '../classNames.js';
import { Skeleton } from '../Skeleton/Skeleton.js';
import styles from './Table.module.scss';

const barWidths = ['72%', '58%', '80%', '64%', '76%', '54%', '68%'];

/** Rows of grey bars, as tall as the real ones so nothing moves later. */
export function LoadingRows({
  count,
  columns,
  selectable,
}: {
  count: number;
  columns: readonly { key: string; secondary?: unknown }[];
  selectable: boolean;
}) {
  return Array.from({ length: count }, (_, row) => (
    <tr key={row} aria-hidden="true">
      {selectable && (
        <td className={styles.selection}>
          <Skeleton width={13} height={13} />
        </td>
      )}
      {columns.map(({ key, secondary }, column) => (
        <td key={key}>
          <Skeleton width={barWidths[(row + column * 2) % barWidths.length]} />
          {Boolean(secondary) && (
            <div className={classNames(styles.secondary, styles.secondaryBar)}>
              <Skeleton secondary width={62} />
            </div>
          )}
        </td>
      ))}
    </tr>
  ));
}

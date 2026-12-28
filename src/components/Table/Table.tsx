import {
  useRef,
  useState,
  type ChangeEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Checkbox } from '../Checkbox/Checkbox';
import { classNames } from '../classNames';
import styles from './Table.module.scss';
import { nextSort, selectRange, sortRows, type Sort } from './rows';

interface ColumnBase<Row> {
  title: string;
  /** A second, smaller line under the value, such as a record ID. */
  secondary?: (row: Row) => ReactNode;
  /** Orders two rows, and makes the column sortable. */
  compare?: (a: Row, b: Row) => number;
  /** Uses the monospaced font, for numbers, IDs and times. */
  mono?: boolean;
  /** Any CSS width. Columns without one share the space that is left. */
  width?: number | string;
}

export type TableColumn<Row> = ColumnBase<Row> &
  (
    | {
        /** The property to show. */
        key: keyof Row & string;
        /** Shows something other than the plain value. */
        render?: (row: Row) => ReactNode;
      }
    | { key: string; render: (row: Row) => ReactNode }
  );

export interface TableProps<Row> {
  /** Names the table for screen readers. */
  label: string;
  columns: readonly TableColumn<Row>[];
  data: readonly Row[];
  rowKey: (row: Row) => string;
  density?: 'default' | 'compact';
  /** Limits the height. The rows scroll and the header stays in view. */
  maxHeight?: number | string;
  /** Shown in place of the rows when there are none. */
  empty?: ReactNode;
  /** The keys of the selected rows. Adds the checkbox column. */
  selectedKeys?: readonly string[];
  onSelectionChange?: (keys: string[]) => void;
}

export function Table<Row>({
  label,
  columns,
  data,
  rowKey,
  density = 'default',
  maxHeight,
  empty = 'No records',
  selectedKeys,
  onSelectionChange,
}: TableProps<Row>) {
  const [sort, setSort] = useState<Sort | null>(null);
  const lastToggledKey = useRef<string | null>(null);

  const rows = sortRows(data, columns, sort);
  const keys = rows.map(rowKey);
  const selected = new Set(selectedKeys);
  const selectedCount = keys.filter((key) => selected.has(key)).length;
  const allSelected = keys.length > 0 && selectedCount === keys.length;

  function toggleAll() {
    // Selected rows that aren't in this data, such as another page, stay so.
    const others = [...selected].filter((key) => !keys.includes(key));
    onSelectionChange?.(allSelected ? others : [...others, ...keys]);
  }

  function toggleRow(key: string, event: ChangeEvent<HTMLInputElement>) {
    const { shiftKey } = event.nativeEvent as globalThis.MouseEvent;
    const from = shiftKey ? lastToggledKey.current : null;
    onSelectionChange?.(
      selectRange(keys, selected, from ?? key, key, event.target.checked),
    );
    lastToggledKey.current = key;
  }

  return (
    <div
      className={styles.scroller}
      style={{ maxHeight }}
      // Lets the keyboard scroll it.
      {...(maxHeight !== undefined && {
        tabIndex: 0,
        role: 'group',
        'aria-label': label,
      })}
    >
      <table
        aria-label={label}
        className={classNames(
          styles.table,
          density === 'compact' && styles.compact,
        )}
        // Below this the columns get too narrow to read, so the table scrolls.
        style={{ minWidth: columns.length * 120 }}
      >
        <thead>
          <tr>
            {selectedKeys && (
              <th scope="col" className={styles.selection}>
                <Checkbox
                  aria-label="Select all rows"
                  checked={allSelected}
                  mixed={selectedCount > 0 && !allSelected}
                  disabled={keys.length === 0}
                  onChange={toggleAll}
                />
              </th>
            )}
            {columns.map((column) => (
              <HeaderCell
                key={column.key}
                title={column.title}
                width={column.width}
                sortable={Boolean(column.compare)}
                direction={sort?.key === column.key ? sort.direction : null}
                onSort={() => setSort(nextSort(sort, column.key))}
              />
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const key = keys[index]!;
            return (
              <tr
                key={key}
                className={classNames(selected.has(key) && styles.selected)}
              >
                {selectedKeys && (
                  <td className={styles.selection}>
                    <Checkbox
                      aria-label={`Select row ${key}`}
                      checked={selected.has(key)}
                      onChange={(event) => toggleRow(key, event)}
                    />
                  </td>
                )}
                {columns.map((column) => (
                  <BodyCell key={column.key} row={row} column={column} />
                ))}
              </tr>
            );
          })}
          {rows.length === 0 && (
            <tr>
              <td
                className={styles.empty}
                colSpan={columns.length + (selectedKeys ? 1 : 0)}
              >
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function HeaderCell(props: {
  title: string;
  width?: number | string;
  sortable: boolean;
  direction: Sort['direction'] | null;
  onSort: () => void;
}) {
  const { title, width, sortable, direction, onSort } = props;
  if (!sortable) {
    return (
      <th scope="col" style={{ width }}>
        {title}
      </th>
    );
  }
  return (
    <th scope="col" style={{ width }} aria-sort={direction ?? 'none'}>
      <button
        type="button"
        className={classNames(styles.sort, direction !== null && styles.sorted)}
        onClick={onSort}
      >
        {title}
        <span className={styles.caret} aria-hidden="true">
          {direction === null ? '↕' : direction === 'ascending' ? '↑' : '↓'}
        </span>
      </button>
    </th>
  );
}

function BodyCell<Row>({
  row,
  column,
}: {
  row: Row;
  column: TableColumn<Row>;
}) {
  const value = column.render
    ? column.render(row)
    : (row[column.key as keyof Row] as ReactNode);
  const isEmpty = value === null || value === undefined || value === '';

  return (
    <td>
      <div
        className={classNames(styles.value, column.mono && styles.mono)}
        onMouseEnter={showFullText}
      >
        {isEmpty ? <span className={styles.none}>—</span> : value}
      </div>
      {column.secondary && (
        <div className={styles.secondary} onMouseEnter={showFullText}>
          {column.secondary(row)}
        </div>
      )}
    </td>
  );
}

/** Gives a line that is cut off a tooltip with its full text. */
function showFullText({ currentTarget: line }: MouseEvent<HTMLElement>) {
  const isCutOff = line.scrollWidth > line.clientWidth;
  line.title = isCutOff ? (line.textContent ?? '') : '';
}

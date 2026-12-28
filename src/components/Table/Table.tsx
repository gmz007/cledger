import {
  useRef,
  useState,
  type ChangeEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Checkbox } from '../Checkbox/Checkbox.js';
import { Pagination } from '../Pagination/Pagination.js';
import { lastPage } from '../Pagination/pages.js';
import { classNames } from '../classNames.js';
import { LoadingRows } from './LoadingRows.js';
import { minTableWidth } from './minTableWidth.js';
import styles from './Table.module.scss';
import { nextSort, selectRange, sortRows, type Sort } from './rows.js';
import { useScrolls } from './useScrolls.js';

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

/** The properties of a row that can be shown as they are. */
type PlainKey<Row> = {
  [Key in keyof Row & string]-?: Row[Key] extends
    string | number | null | undefined
    ? Key
    : never;
}[keyof Row & string];

export type TableColumn<Row> = ColumnBase<Row> &
  (
    | {
        /** The property to show. Other kinds of value need `render`. */
        key: PlainKey<Row>;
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
  /** Shown in place of the rows when there are none, such as an EmptyState. */
  empty?: ReactNode;
  /** Shows grey bars in place of the rows. */
  loading?: boolean;
  /** How many rows to show at a time. Adds the pagination. */
  pageSize?: number;
  /**
   * The page shown. Leave it out to let the table keep track of it, or set it
   * to go back to page 1 when a filter changes.
   */
  page?: number;
  onPageChange?: (page: number) => void;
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
  loading,
  pageSize,
  page,
  onPageChange,
  selectedKeys,
  onSelectionChange,
}: TableProps<Row>) {
  const [sort, setSort] = useState<Sort | null>(null);
  const [ownPage, setOwnPage] = useState(1);
  const scroller = useRef<HTMLDivElement>(null);
  const scrolls = useScrolls(scroller);
  const lastToggledKey = useRef<string | null>(null);

  const sorted = sortRows(data, columns, sort);
  const rowsPerPage = pageSize ?? (data.length || 1);
  // The rows of a later page may have been removed or filtered out.
  const currentPage = Math.min(
    page ?? ownPage,
    lastPage(data.length, rowsPerPage),
  );
  const rows = sorted.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );
  const keys = rows.map(rowKey);
  const selected = new Set(selectedKeys);
  const selectedCount = keys.filter((key) => selected.has(key)).length;
  const allSelected = keys.length > 0 && selectedCount === keys.length;

  function goToPage(next: number) {
    setOwnPage(next);
    onPageChange?.(next);
  }

  function sortBy(key: string) {
    setSort(nextSort(sort, key));
    if (currentPage !== 1) goToPage(1);
  }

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
    <div className={styles.frame}>
      <div
        ref={scroller}
        className={styles.scroller}
        style={{ maxHeight }}
        // Lets the keyboard scroll it.
        {...(scrolls && {
          tabIndex: 0,
          role: 'group',
          'aria-label': label,
        })}
      >
        <table
          aria-label={label}
          aria-busy={loading}
          className={classNames(
            styles.table,
            density === 'compact' && styles.compact,
          )}
          style={{
            minWidth: minTableWidth(columns, selectedKeys !== undefined),
          }}
        >
          <thead>
            <tr>
              {selectedKeys && (
                <th scope="col" className={styles.selection}>
                  <Checkbox
                    aria-label="Select all rows"
                    checked={allSelected}
                    indeterminate={selectedCount > 0 && !allSelected}
                    disabled={loading || keys.length === 0}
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
                  onSort={() => sortBy(column.key)}
                />
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <LoadingRows
                count={rows.length || pageSize || 7}
                columns={columns}
                selectable={selectedKeys !== undefined}
              />
            )}
            {!loading &&
              rows.map((row, index) => {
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
            {!loading && rows.length === 0 && (
              <tr>
                <td
                  className={styles.empty}
                  colSpan={columns.length + (selectedKeys ? 1 : 0)}
                >
                  <div className={styles.emptyMessage}>{empty}</div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {loading !== undefined && (
        <div className={styles.status} role="status">
          {loading && `Loading ${label}`}
        </div>
      )}
      {pageSize && (
        <div className={styles.pagination}>
          {/* The number of records isn't known on the first load. */}
          {!(loading && data.length === 0) && (
            <Pagination
              label={`${label} pages`}
              page={currentPage}
              pageSize={pageSize}
              total={data.length}
              onPageChange={goToPage}
            />
          )}
        </div>
      )}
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

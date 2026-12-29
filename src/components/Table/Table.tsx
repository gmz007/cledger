import {
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from 'react';
import { Checkbox } from '../Checkbox/Checkbox.js';
import { Pagination } from '../Pagination/Pagination.js';
import { lastPage } from '../Pagination/pages.js';
import { classNames } from '../classNames.js';
import { followLink } from '../followLink.js';
import { isEmpty } from '../isEmpty.js';
import { showFullText } from '../showFullText.js';
import { LoadingRows } from './LoadingRows.js';
import { minTableWidth } from './minTableWidth.js';
import styles from './Table.module.scss';
import { nextSort, selectRange, sortRows, type Sort } from './rows.js';
import { useScrolls } from './useScrolls.js';

interface ColumnBase<Row> {
  title: string;
  /** Leaves the title to screen readers, for a column of buttons. */
  hideTitle?: boolean;
  /**
   * Makes the value a link to this address, such as the page of the record.
   * Return undefined for a row without one.
   */
  href?: (row: Row) => string | undefined;
  /** Makes the value a button. Use `href` for what has an address. */
  onClick?: (row: Row) => void;
  /** A second, smaller line under the value, such as a record ID. */
  detail?: (row: Row) => ReactNode;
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
  /** Opens the `href` of a column with the app's router, in place of a page load. */
  onNavigate?: (href: string) => void;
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
  /** Buttons for the selected rows. They can't be used while there are none. */
  selectionActions?: ReactNode;
}

export function Table<Row>({
  label,
  columns,
  data,
  rowKey,
  onNavigate,
  density = 'default',
  maxHeight,
  empty = 'No records',
  loading,
  pageSize,
  page,
  onPageChange,
  selectedKeys,
  onSelectionChange,
  selectionActions,
}: TableProps<Row>) {
  const [sort, setSort] = useState<Sort | null>(null);
  const [ownPage, setOwnPage] = useState(1);
  const scroller = useRef<HTMLDivElement>(null);
  const scrolls = useScrolls(scroller);
  const lastToggledKey = useRef<string | null>(null);
  const actionsHaveFocus = useRef(false);
  const selectAll = useRef<HTMLInputElement>(null);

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
  const hasSelection = selected.size > 0;

  // An action that clears the selection also disables its own button, which
  // would lose the focus. The next thing to do is to select again.
  useLayoutEffect(() => {
    if (hasSelection || !actionsHaveFocus.current) return;
    actionsHaveFocus.current = false;
    selectAll.current?.focus();
  }, [hasSelection]);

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
      {selectionActions && (
        <fieldset
          className={styles.selectionActions}
          aria-label="Actions for the selected rows"
          disabled={!hasSelection}
          onFocus={() => {
            actionsHaveFocus.current = true;
          }}
          onBlur={(event) => {
            // The browser may take the focus from a disabled button before the
            // effect above runs. Only a person moving on counts.
            if (!event.currentTarget.disabled) actionsHaveFocus.current = false;
          }}
        >
          <span className={styles.selectedCount}>
            {selected.size.toLocaleString('en-US')} selected
          </span>
          {selectionActions}
        </fieldset>
      )}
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
                    ref={selectAll}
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
                  hideTitle={column.hideTitle}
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
                      <BodyCell
                        key={column.key}
                        row={row}
                        column={column}
                        onNavigate={onNavigate}
                      />
                    ))}
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {/* Below the table, not in it, so that it is centred in the part of a wide
          table that is in view. */}
      {!loading && rows.length === 0 && (
        <div className={styles.empty}>{empty}</div>
      )}
      {loading !== undefined && (
        <div className={styles.srOnly} role="status">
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
  hideTitle?: boolean;
  width?: number | string;
  sortable: boolean;
  direction: Sort['direction'] | null;
  onSort: () => void;
}) {
  const { title, hideTitle, width, sortable, direction, onSort } = props;
  if (!sortable) {
    return (
      <th scope="col" style={{ width }} onMouseEnter={showFullText}>
        {hideTitle ? <span className={styles.srOnly}>{title}</span> : title}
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
        <span className={styles.sortTitle} onMouseEnter={showFullText}>
          {title}
        </span>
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
  onNavigate,
}: {
  row: Row;
  column: TableColumn<Row>;
  onNavigate?: (href: string) => void;
}) {
  const value = column.render
    ? column.render(row)
    : (row[column.key as keyof Row] as ReactNode);
  const empty = isEmpty(value);

  return (
    <td>
      <div
        className={classNames(styles.value, column.mono && styles.mono)}
        onMouseEnter={showFullText}
      >
        {empty && <span className={styles.none}>—</span>}
        {!empty && (
          <CellValue row={row} column={column} onNavigate={onNavigate}>
            {value}
          </CellValue>
        )}
      </div>
      {column.detail && (
        <div className={styles.detail} onMouseEnter={showFullText}>
          {column.detail(row)}
        </div>
      )}
    </td>
  );
}

/** The value of a cell: a link, a button or as it is. */
function CellValue<Row>({
  row,
  column,
  onNavigate,
  children,
}: {
  row: Row;
  column: TableColumn<Row>;
  onNavigate?: (href: string) => void;
  children: ReactNode;
}) {
  const href = column.href?.(row);
  const { onClick } = column;

  if (href !== undefined) {
    return (
      <a
        className={styles.link}
        href={href}
        onClick={(event) => followLink(event, href, onNavigate)}
        onMouseEnter={showFullText}
      >
        {children}
      </a>
    );
  }
  if (onClick) {
    return (
      <button
        type="button"
        className={styles.link}
        onClick={() => onClick(row)}
        onMouseEnter={showFullText}
      >
        {children}
      </button>
    );
  }
  return children;
}

import {
  useEffect,
  useId,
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
import { nextSort, selectRange, sortRows, type TableSort } from './rows.js';
import { useScrolls } from './useScrolls.js';

export type { TableSort };

interface ColumnBase<Row> {
  title: string;
  /**
   * Leaves the title to screen readers, for a column of buttons. A row without
   * any stays blank there.
   */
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
  /** Set it to false for a second line of words. True by default. */
  detailMono?: boolean;
  /** Orders two rows, and makes the column sortable. For rows that are all loaded. */
  compare?: (a: Row, b: Row) => number;
  /** Makes the column sortable by the server. See `onSortChange`. */
  sortable?: boolean;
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
  /** All the rows, or those of one page if there is a `total`. */
  data: readonly Row[];
  rowKey: (row: Row) => string;
  /** Opens the `href` of a column with the app's router, in place of a page load. */
  onNavigate?: (href: string) => void;
  /** Makes the rows of this table lower than the density of the app does. */
  density?: 'default' | 'compact';
  /** Limits the height. The rows scroll and the header stays in view. */
  maxHeight?: number | string;
  /** Shown in place of the rows when there are none, such as an EmptyState. */
  empty?: ReactNode;
  /** Shows grey bars in place of the rows. */
  loading?: boolean;
  /**
   * How many rows of bars to show while the number of records isn't known. By
   * default a full page, or 7 without pages.
   */
  loadingRows?: number;
  /** How many rows to show at a time. Adds the pagination. */
  pageSize?: number;
  /**
   * The page shown. Leave it out to let the table keep track of it, or set it
   * to go back to page 1 when a filter changes.
   */
  page?: number;
  onPageChange?: (page: number) => void;
  /**
   * How many records there are on all pages, when a server sends one page at a
   * time. The table then shows `data` as it is, without sorting it. It keeps
   * the last total for as long as this is undefined, as while a page loads.
   */
  total?: number;
  /**
   * The order shown, or null for the default order. Leave it out to let the
   * table keep track of it.
   */
  sort?: TableSort | null;
  /**
   * Runs when someone picks another order. From a later page, `onPageChange`
   * runs right after it with page 1. If one state holds both, update it from
   * its latest value, as in `setRequest((last) => ({ ...last, sort }))`.
   */
  onSortChange?: (sort: TableSort | null) => void;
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
  loadingRows,
  pageSize,
  page,
  onPageChange,
  total,
  sort: requestedSort,
  onSortChange,
  selectedKeys,
  onSelectionChange,
  selectionActions,
}: TableProps<Row>) {
  const [ownSort, setOwnSort] = useState<TableSort | null>(null);
  const [ownPage, setOwnPage] = useState(1);
  const [lastTotal, setLastTotal] = useState(total);
  const id = useId();
  const scroller = useRef<HTMLDivElement>(null);
  const scrolls = useScrolls(scroller);
  const lastToggledKey = useRef<string | null>(null);
  const actionsHaveFocus = useRef(false);
  const selectAll = useRef<HTMLInputElement>(null);

  if (total !== undefined && total !== lastTotal) setLastTotal(total);
  const serverTotal = total ?? lastTotal;
  const recordCount = serverTotal ?? data.length;

  const sort = requestedSort === undefined ? ownSort : requestedSort;
  const requestedPage = page ?? ownPage;
  const rowsPerPage = pageSize ?? (data.length || 1);
  const pageCount = lastPage(recordCount, rowsPerPage);
  // The rows of a later page may have been removed or filtered out.
  const currentPage = Math.min(requestedPage, pageCount);
  const firstRow = (currentPage - 1) * rowsPerPage;
  const rows =
    serverTotal === undefined
      ? sortRows(data, columns, sort).slice(firstRow, firstRow + rowsPerPage)
      : data;
  const rowsOnPage = Math.min(rowsPerPage, recordCount - firstRow);

  // With pages from a server, the rows of the last page have yet to be loaded.
  const pageIsGone =
    total !== undefined && !loading && requestedPage > pageCount;
  const waiting = loading || pageIsGone;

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

  useEffect(() => {
    if (!pageIsGone) return;
    // The app has to load the page too, so the table can't only clamp it.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOwnPage(pageCount);
    onPageChange?.(pageCount);
  }, [pageIsGone, pageCount, onPageChange]);

  function goToPage(next: number) {
    setOwnPage(next);
    onPageChange?.(next);
  }

  function sortBy(key: string) {
    const next = nextSort(sort, key);
    setOwnSort(next);
    onSortChange?.(next);
    if (requestedPage !== 1) goToPage(1);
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
          aria-busy={waiting}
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
                    // While a page loads, `data` may still be the one before.
                    checked={!waiting && allSelected}
                    indeterminate={
                      !waiting && selectedCount > 0 && !allSelected
                    }
                    disabled={waiting || keys.length === 0}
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
                  sortable={Boolean(column.sortable || column.compare)}
                  direction={sort?.key === column.key ? sort.direction : null}
                  onSort={() => sortBy(column.key)}
                />
              ))}
            </tr>
          </thead>
          <tbody>
            {waiting && (
              <LoadingRows
                count={rowsOnPage || loadingRows || pageSize || 7}
                columns={columns}
                selectable={selectedKeys !== undefined}
              />
            )}
            {!waiting &&
              rows.map((row, index) => {
                const key = keys[index]!;
                const checkboxId = `${id}-checkbox-${index}`;
                const nameId = `${id}-name-${index}`;
                return (
                  <tr
                    key={key}
                    className={classNames(selected.has(key) && styles.selected)}
                  >
                    {selectedKeys && (
                      <td className={styles.selection}>
                        <Checkbox
                          id={checkboxId}
                          // Named after what the first column shows.
                          aria-label="Select row"
                          aria-labelledby={`${checkboxId} ${nameId}`}
                          checked={selected.has(key)}
                          onChange={(event) => toggleRow(key, event)}
                        />
                      </td>
                    )}
                    {columns.map((column, position) => (
                      <BodyCell
                        key={column.key}
                        valueId={position === 0 ? nameId : undefined}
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
      {!waiting && rows.length === 0 && (
        <div className={styles.empty}>{empty}</div>
      )}
      {loading !== undefined && (
        <div className={styles.srOnly} role="status">
          {waiting && `Loading ${label}`}
        </div>
      )}
      {pageSize && (
        <div className={styles.pagination}>
          {/* The number of records isn't known on the first load. */}
          {!(loading && recordCount === 0) && (
            <Pagination
              label={`${label} pages`}
              page={currentPage}
              pageSize={pageSize}
              total={recordCount}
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
  direction: TableSort['direction'] | null;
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
  valueId,
  row,
  column,
  onNavigate,
}: {
  valueId?: string;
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
        id={valueId}
        className={classNames(styles.value, column.mono && styles.mono)}
        onMouseEnter={showFullText}
      >
        {empty && !column.hideTitle && <span className={styles.none}>—</span>}
        {!empty && (
          <CellValue row={row} column={column} onNavigate={onNavigate}>
            {value}
          </CellValue>
        )}
      </div>
      {column.detail && (
        <div
          className={classNames(
            styles.detail,
            column.detailMono !== false && styles.mono,
          )}
          onMouseEnter={showFullText}
        >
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

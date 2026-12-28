import { Button } from '../Button/Button.js';
import { classNames } from '../classNames.js';
import styles from './Pagination.module.scss';
import { lastPage, pageNumbers } from './pages.js';

export interface PaginationProps {
  /** Names the pagination for screen readers. */
  label?: string;
  /** The page shown, counted from 1. */
  page: number;
  pageSize: number;
  /** How many records there are on all pages together. */
  total: number;
  onPageChange: (page: number) => void;
}

export function Pagination({
  label = 'Pagination',
  page: requestedPage,
  pageSize,
  total,
  onPageChange,
}: PaginationProps) {
  const pageCount = lastPage(total, pageSize);
  // The list may have become shorter since the page was chosen.
  const page = Math.min(requestedPage, pageCount);
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);

  return (
    <nav className={styles.pagination} aria-label={label}>
      <span className={styles.summary} aria-live="polite">
        {total === 0
          ? 'No records'
          : `Showing ${format(first)}–${format(last)} of ${format(total)}`}
      </span>
      <div className={styles.pages}>
        <Button disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          Previous
        </Button>
        {pageNumbers(page, pageCount).map((number, index) =>
          number === null ? (
            <span key={`gap-${index}`} className={styles.gap}>
              …
            </span>
          ) : (
            <Button
              key={number}
              className={classNames(
                styles.page,
                number === page && styles.current,
              )}
              aria-label={`Page ${format(number)}`}
              aria-current={number === page ? 'page' : undefined}
              onClick={() => onPageChange(number)}
            >
              {format(number)}
            </Button>
          ),
        )}
        <Button
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </nav>
  );
}

const format = (count: number) => count.toLocaleString('en-US');

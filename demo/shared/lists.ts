import type { TableSort } from 'cledger';

/** What a screen asks for to show one page of a list. */
export interface ListRequest<Filters> {
  filters: Filters;
  /** Only these records, if they also match the filters. */
  ids?: string[];
  /** Null for the usual order of the list. */
  sort: TableSort | null;
  /** Counted from 1. */
  page: number;
  pageSize: number;
}

/** One page of a list. */
export interface Page<Row> {
  rows: Row[];
  /** How many rows there are on all pages. */
  total: number;
}

/** How to order a list by each column that can be sorted. */
export type Orders<Row> = Record<string, (a: Row, b: Row) => number>;

/** Sorts the rows that match, and then cuts out the page. */
export function toPage<Row>(
  matching: Row[],
  { sort, page, pageSize }: Omit<ListRequest<unknown>, 'filters'>,
  orders: Orders<Row>,
): Page<Row> {
  const compare = sort && orders[sort.key];
  const sign = sort?.direction === 'descending' ? -1 : 1;
  const sorted = compare
    ? [...matching].sort((a, b) => sign * compare(a, b))
    : matching;
  // All rows are on one page if its size is Infinity.
  const first = page === 1 ? 0 : (page - 1) * pageSize;
  return {
    rows: sorted.slice(first, first + pageSize),
    total: matching.length,
  };
}

/** Whether one of the texts has what someone searches for. */
export function hasText(query: string, texts: string[]) {
  const wanted = query.trim().toLowerCase();
  return texts.some((text) => text.toLowerCase().includes(wanted));
}

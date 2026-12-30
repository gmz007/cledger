export interface TableSort {
  /** The key of the column. */
  key: string;
  direction: 'ascending' | 'descending';
}

/** Clicking a header goes from ascending to descending to the default order. */
export function nextSort(
  current: TableSort | null,
  key: string,
): TableSort | null {
  if (current?.key !== key) return { key, direction: 'ascending' };
  if (current.direction === 'ascending')
    return { key, direction: 'descending' };
  return null;
}

export function sortRows<Row>(
  rows: readonly Row[],
  columns: readonly {
    key: string;
    compare?: (a: Row, b: Row) => number;
  }[],
  sort: TableSort | null,
): readonly Row[] {
  const compare = columns.find((column) => column.key === sort?.key)?.compare;
  if (!sort || !compare) return rows;
  const sign = sort.direction === 'ascending' ? 1 : -1;
  return [...rows].sort((a, b) => sign * compare(a, b));
}

/** Selects or clears every row between two keys, in the order shown. */
export function selectRange(
  keys: readonly string[],
  selected: ReadonlySet<string>,
  from: string,
  to: string,
  select: boolean,
): string[] {
  const end = keys.indexOf(to);
  // The row a range started from may have been filtered out since.
  const start = keys.includes(from) ? keys.indexOf(from) : end;
  const range = keys.slice(Math.min(start, end), Math.max(start, end) + 1);

  const result = new Set(selected);
  for (const key of range) {
    if (select) result.add(key);
    else result.delete(key);
  }
  return [...result];
}

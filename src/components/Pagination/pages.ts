/** The last page there is. An empty list still has one. */
export const lastPage = (total: number, pageSize: number) =>
  Math.max(1, Math.ceil(total / pageSize));

/**
 * The page buttons to show, with null for a gap. Long lists always give seven
 * entries, so that Previous and Next stay where they are.
 */
export function pageNumbers(page: number, count: number): (number | null)[] {
  if (count <= 7) return range(1, count);
  if (page <= 4) return [...range(1, 5), null, count];
  if (page >= count - 3) return [1, null, ...range(count - 4, count)];
  return [1, null, page - 1, page, page + 1, null, count];
}

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => from + index);

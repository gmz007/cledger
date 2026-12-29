const checkboxColumn = '36px';
/** Room for a column without a width of its own. */
const readableColumn = '120px';

/** The width below which a table scrolls sideways, as a CSS value. */
export function minTableWidth(
  columns: readonly { width?: number | string }[],
  hasCheckboxes: boolean,
): string {
  const shares: string[] = [];
  const others: string[] = [];
  for (const { width = readableColumn } of columns) {
    if (typeof width === 'number') others.push(`${width}px`);
    else if (width.endsWith('%')) shares.push(width);
    else others.push(width);
  }
  if (hasCheckboxes) others.push(checkboxColumn);

  const widths = [...others, ...shares.map(() => readableColumn)];
  const total = `calc(${widths.join(' + ')})`;

  const shared = shares.reduce((sum, share) => sum + parseFloat(share), 0);
  if (shared === 0 || shared >= 100 || others.length === 0) return total;

  // The other columns only get what the shares leave of the table.
  const left = (100 - shared) / 100;
  return `max(${total}, calc((${others.join(' + ')}) / ${left}))`;
}

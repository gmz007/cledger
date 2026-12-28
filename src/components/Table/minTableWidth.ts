const checkboxColumn = '36px';
/** Room for a column without a width of its own. */
const readableColumn = '120px';

/** The width below which a table scrolls sideways, as a CSS value. */
export function minTableWidth(
  columns: readonly { width?: number | string }[],
  hasCheckboxes: boolean,
): string {
  const widths = columns.map(({ width }) => {
    if (typeof width === 'number') return `${width}px`;
    // A percentage is a share of the table, so it can't help to size the table.
    if (width === undefined || width.endsWith('%')) return readableColumn;
    return width;
  });
  if (hasCheckboxes) widths.push(checkboxColumn);
  return `calc(${widths.join(' + ')})`;
}

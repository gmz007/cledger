/** The narrowest a column without a pixel width can get and stay readable. */
const readable = 120;
const checkboxColumn = 36;

/**
 * The width below which a table scrolls sideways, as a CSS value. It leaves
 * room for the columns without a width after the others have taken theirs.
 */
export function minTableWidth(
  columns: readonly { width?: number | string }[],
  hasCheckboxes: boolean,
): string {
  const fixed = [`${hasCheckboxes ? checkboxColumn : 0}px`];
  let percentages = 0;
  let percentageColumns = 0;
  let openColumns = 0;

  for (const { width } of columns) {
    if (width === undefined) {
      openColumns += 1;
    } else if (typeof width === 'number') {
      fixed.push(`${width}px`);
    } else if (width.trim().endsWith('%')) {
      percentages += parseFloat(width) / 100;
      percentageColumns += 1;
    } else {
      fixed.push(width);
    }
  }

  const fixedSum = fixed.join(' + ');
  const everyColumn = `${fixedSum} + ${(openColumns + percentageColumns) * readable}px`;
  // Percentages of 100 or more leave nothing to share out at any width.
  if (openColumns === 0 || percentages >= 1) return `calc(${everyColumn})`;
  const openShare = `(${fixedSum} + ${openColumns * readable}px) / ${1 - percentages}`;
  return `max(${everyColumn}, ${openShare})`;
}

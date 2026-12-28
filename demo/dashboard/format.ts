const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

/** Turns 2026-09-12 into 12 Sep 2026. */
export function formatDate(isoDate: string) {
  const [year, month, day] = isoDate.split('-');
  return `${day} ${months[Number(month) - 1]} ${year}`;
}

export const formatCount = (count: number) => count.toLocaleString('en-US');

/** "1 account", "3 accounts" */
export const countOf = (count: number, noun: string) =>
  `${formatCount(count)} ${noun}${count === 1 ? '' : 's'}`;

export const formatCount = (count: number) => count.toLocaleString('en-US');

/** "1 account", "3 accounts" */
export const countOf = (count: number, noun: string) =>
  `${formatCount(count)} ${noun}${count === 1 ? '' : 's'}`;

/** Turns 77040 into $77,040. */
export const formatMoney = (amount: number) => `$${formatCount(amount)}`;

/** Turns 308160 into $308K, and 2140000 into $2.14M. */
export function formatShortMoney(amount: number) {
  if (amount < 1000) return formatMoney(amount);
  return amount < 1_000_000
    ? `$${Math.round(amount / 1000)}K`
    : `$${(amount / 1_000_000).toFixed(2)}M`;
}

/** Turns 61400000 into 61.4M. */
export const formatMillions = (count: number) =>
  `${(count / 1_000_000).toFixed(1)}M`;

/** Turns 9100 GB into 9.1 TB. */
export const formatStorage = (gigabytes: number) =>
  gigabytes >= 1000 ? `${(gigabytes / 1000).toFixed(1)} TB` : `${gigabytes} GB`;

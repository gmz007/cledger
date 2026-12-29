import type { DateRange } from 'cledger';

/** The example takes place on this day, so that its records stay believable. */
export const today = '2026-08-31';

export function addDays(date: string, days: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

/** Only for days up to the 28th, which every month has. */
export function addMonths(date: string, months: number) {
  const result = new Date(date);
  result.setUTCMonth(result.getUTCMonth() + months);
  return result.toISOString().slice(0, 10);
}

export const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

/** Every day is within no range at all. */
export const isWithin = (date: string, range: DateRange | null) =>
  !range || (date >= range.from && date <= range.to);

const monthNames = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

export const monthName = (date: string) =>
  monthNames[Number(date.slice(5, 7)) - 1]!;

/** Turns 2026-09-12 into 12 Sep 2026. */
export const formatDate = (date: string) =>
  `${date.slice(8, 10)} ${monthName(date)} ${date.slice(0, 4)}`;

/** Turns 2026-08-31T09:02:41 into 31 Aug 2026 · 09:02. */
export const formatTime = (time: string) =>
  `${formatDate(time)} · ${time.slice(11, 16)}`;

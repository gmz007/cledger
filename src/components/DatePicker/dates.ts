// Dates are strings such as 2026-09-12, which have no time zone to get wrong
// and sort in order when compared. A month is the date of its first day.

export const weekdays = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const parse = (date: string) => new Date(`${date}T00:00:00Z`);
const toDate = (time: Date) => time.toISOString().slice(0, 10);

/** The current day where the person is. */
export function today() {
  const now = new Date();
  return toDate(
    new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())),
  );
}

export function addDays(date: string, days: number) {
  const result = parse(date);
  result.setUTCDate(result.getUTCDate() + days);
  return toDate(result);
}

/** Keeps the day, or takes the last one of a month that is too short for it. */
export function addMonths(date: string, count: number) {
  const result = parse(monthOf(date));
  result.setUTCMonth(result.getUTCMonth() + count + 1, 0);
  const day = Math.min(dayOf(date), result.getUTCDate());
  result.setUTCDate(day);
  return toDate(result);
}

export const monthOf = (date: string) => `${date.slice(0, 7)}-01`;
export const dayOf = (date: string) => Number(date.slice(8));

/** The place of a date in its week, from 0 for Monday. */
export const weekdayOf = (date: string) => (parse(date).getUTCDay() + 6) % 7;

/** The date, or the closest one from `min` to `max`. */
export function clamp(date: string, min?: string, max?: string) {
  if (min && date < min) return min;
  if (max && date > max) return max;
  return date;
}

/** The weeks of a month, with null for the days of other months. */
export function weeksOf(month: string) {
  const weeks: (string | null)[][] = [];
  let monday = addDays(month, -weekdayOf(month));
  while (monday < addMonths(month, 1)) {
    const week = weekdays.map((_, index) => addDays(monday, index));
    weeks.push(week.map((date) => (monthOf(date) === month ? date : null)));
    monday = addDays(monday, 7);
  }
  return weeks;
}

const monthName = (date: string) => months[Number(date.slice(5, 7)) - 1]!;
const dayAndMonth = (date: string) =>
  `${date.slice(8)} ${monthName(date).slice(0, 3)}`;

/** Turns 2026-09-12 into September 2026. */
export const formatMonth = (date: string) =>
  `${monthName(date)} ${date.slice(0, 4)}`;

/** Turns 2026-09-12 into 12 Sep 2026. */
export const formatDate = (date: string) =>
  `${dayAndMonth(date)} ${date.slice(0, 4)}`;

/** Turns 2026-09-12 into Saturday 12 September 2026. */
export const formatFullDate = (date: string) =>
  `${weekdays[weekdayOf(date)]} ${dayOf(date)} ${formatMonth(date)}`;

/** Turns a range into 18 Aug – 09 Sep 2026. */
export function formatRange(from: string, to: string) {
  if (from === to) return formatDate(from);
  const sameYear = from.slice(0, 4) === to.slice(0, 4);
  return `${sameYear ? dayAndMonth(from) : formatDate(from)} – ${formatDate(to)}`;
}

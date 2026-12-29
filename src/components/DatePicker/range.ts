/** Both days are part of the range. */
export interface DateRange {
  /** The first day, such as 2026-08-18. */
  from: string;
  /** The last day. */
  to: string;
}

/** The part of a range that a day is chosen for. */
export type RangeEnd = keyof DateRange;

/** A range while it is being chosen, when one or both days can be missing. */
export type RangeDraft = Partial<DateRange>;

export const isComplete = (draft: RangeDraft): draft is DateRange =>
  Boolean(draft.from && draft.to);

/** The range after `day` is chosen for one end of it. */
export function withDay(
  draft: RangeDraft,
  end: RangeEnd,
  day: string,
): RangeDraft {
  const next = { ...draft, [end]: day };
  // A last day before the first one, or the reverse, starts a new range.
  return isComplete(next) && next.from > next.to ? { from: day } : next;
}

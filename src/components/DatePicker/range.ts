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
  // A first day after the whole range starts a new one.
  if (end === 'from' && isComplete(draft) && day > draft.to) {
    return { from: day };
  }
  const other = end === 'from' ? draft.to : draft.from;
  if (!other) return { [end]: day };
  // Days chosen in the wrong order swap places.
  return day < other ? { from: day, to: other } : { from: other, to: day };
}

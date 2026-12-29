import { forwardRef, useRef, useState, type RefObject } from 'react';
import { Button } from '../Button/Button.js';
import { Calendar } from './Calendar.js';
import { DateControl, type DateControlOptions } from './DateControl.js';
import styles from './DateControl.module.scss';
import { formatRange } from './dates.js';

/** Both days are part of the range. */
export interface DateRange {
  /** The first day, such as 2026-08-18. */
  from: string;
  /** The last day. */
  to: string;
}

export interface DateRangePickerProps extends DateControlOptions {
  /** The chosen range. Pass null for no choice. */
  value?: DateRange | null;
  /** The starting range, when the picker keeps its own state. */
  defaultValue?: DateRange;
  /** Runs once both days are chosen. Null means that the range was cleared. */
  onChange?: (value: DateRange | null) => void;
  /** Sends the first day under this name when a form is submitted. */
  fromName?: string;
  /** Sends the last day under this name when a form is submitted. */
  toName?: string;
}

export const DateRangePicker = forwardRef<
  HTMLButtonElement,
  DateRangePickerProps
>(function DateRangePicker(
  {
    value,
    defaultValue,
    onChange,
    min,
    max,
    fromName,
    toName,
    placeholder = 'Choose dates',
    required,
    ...props
  },
  ref,
) {
  const initialValue = defaultValue ?? null;
  const [ownValue, setOwnValue] = useState(initialValue);
  const [open, setOpen] = useState(false);
  const activeDayRef = useRef<HTMLButtonElement>(null);
  const range = value === undefined ? ownValue : value;

  function choose(next: DateRange | null) {
    setOpen(false);
    setOwnValue(next);
    if (next?.from !== range?.from || next?.to !== range?.to) onChange?.(next);
  }

  return (
    <DateControl
      ref={ref}
      text={range ? formatRange(range.from, range.to) : undefined}
      formValues={[
        [fromName, range?.from],
        [toName, range?.to],
      ]}
      onFormReset={() => setOwnValue(initialValue)}
      open={open}
      onOpenChange={setOpen}
      popupLabel="Choose dates"
      initialFocus={activeDayRef}
      placeholder={placeholder}
      required={required}
      {...props}
    >
      <RangeCalendar
        range={range}
        min={min}
        max={max}
        clearable={!required}
        onChoose={choose}
        activeDayRef={activeDayRef}
      />
    </DateControl>
  );
});

interface RangeCalendarProps {
  range: DateRange | null;
  min?: string;
  max?: string;
  clearable: boolean;
  onChoose: (range: DateRange | null) => void;
  activeDayRef: RefObject<HTMLButtonElement | null>;
}

/** Holds the first day until the last one is chosen too. */
function RangeCalendar({
  range,
  min,
  max,
  clearable,
  onChoose,
  activeDayRef,
}: RangeCalendarProps) {
  const [firstPick, setFirstPick] = useState<string | null>(null);
  /** The day the pointer or focus is on, up to which the range is previewed. */
  const [reached, setReached] = useState('');
  const shown = firstPick ? inOrder(firstPick, reached) : range;

  function pick(date: string) {
    if (firstPick) {
      onChoose(inOrder(firstPick, date));
    } else {
      setFirstPick(date);
      setReached(date);
    }
  }

  return (
    <>
      <Calendar
        monthCount={2}
        from={shown?.from}
        to={shown?.to}
        min={min}
        max={max}
        onPick={pick}
        onReach={setReached}
        activeDayRef={activeDayRef}
      />
      <div className={styles.footer}>
        <span role="status">
          {firstPick ? 'Choose the last day' : 'Choose the first day'}
        </span>
        {range && !firstPick && clearable && (
          <Button variant="text" onClick={() => onChoose(null)}>
            Clear
          </Button>
        )}
      </div>
    </>
  );
}

const inOrder = (a: string, b: string): DateRange =>
  a < b ? { from: a, to: b } : { from: b, to: a };

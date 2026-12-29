import {
  useId,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { flushSync } from 'react-dom';
import { classNames } from '../classNames.js';
import styles from './Calendar.module.scss';
import {
  addDays,
  addMonths,
  clamp,
  dayOf,
  formatFullDate,
  formatMonth,
  monthOf,
  today,
  weekdayOf,
  weekdays,
  weeksOf,
} from './dates.js';

interface CalendarProps {
  /** How many months it shows at once. */
  monthCount?: number;
  /** The selected days. For a single day, both are the same. */
  from?: string;
  to?: string;
  /** The day to start at, when that isn't the first selected one. */
  startDay?: string;
  min?: string;
  max?: string;
  onPick: (date: string) => void;
  /** Runs when the pointer or keyboard focus reaches a day. */
  onReach?: (date: string) => void;
  /** Gets the day that Tab stops at. */
  activeDayRef: RefObject<HTMLButtonElement | null>;
}

export function Calendar({
  monthCount = 1,
  from,
  to,
  startDay = from ?? today(),
  min,
  max,
  onPick,
  onReach,
  activeDayRef,
}: CalendarProps) {
  // Tab stops at one day, and the arrow keys move from there.
  const [activeDay, setActiveDay] = useState(() => clamp(startDay, min, max));
  const [firstMonth, setFirstMonth] = useState(() =>
    placeMonths(activeDay, monthOf(from ?? activeDay)),
  );
  const months = Array.from({ length: monthCount }, (_, index) =>
    addMonths(firstMonth, index),
  );
  const isFirst = Boolean(min) && firstMonth <= monthOf(min!);
  const isLast = Boolean(max) && months.at(-1)! >= monthOf(max!);

  /** The first month to show: the given one if the day is then in view. */
  function placeMonths(day: string, month: string) {
    const beforeLast = 1 - monthCount;
    const inView = clamp(
      month,
      addMonths(monthOf(day), beforeLast),
      monthOf(day),
    );
    // Without this, a range up to today would open with an empty second month.
    return clamp(
      clamp(inView, undefined, max && addMonths(monthOf(max), beforeLast)),
      min && monthOf(min),
    );
  }

  function goTo(date: string, month = firstMonth) {
    const day = clamp(date, min, max);
    setActiveDay(day);
    setFirstMonth(placeMonths(day, month));
  }

  function turnPages(count: number) {
    goTo(addMonths(activeDay, count), addMonths(firstMonth, count));
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const next = dayForKey(activeDay, event);
    if (!next) return;

    event.preventDefault();
    // The day may be in a month that has yet to appear.
    flushSync(() => goTo(next));
    activeDayRef.current?.focus();
  }

  return (
    <div className={styles.calendar}>
      <div className={styles.previous}>
        <PageButton
          label="Previous year"
          disabled={isFirst}
          onClick={() => turnPages(-12)}
        >
          «
        </PageButton>
        <PageButton
          label="Previous month"
          disabled={isFirst}
          onClick={() => turnPages(-1)}
        >
          ‹
        </PageButton>
      </div>
      <div className={styles.next}>
        <PageButton
          label="Next month"
          disabled={isLast}
          onClick={() => turnPages(1)}
        >
          ›
        </PageButton>
        <PageButton
          label="Next year"
          disabled={isLast}
          onClick={() => turnPages(12)}
        >
          »
        </PageButton>
      </div>
      <div className={styles.months} onKeyDown={handleKeyDown}>
        {months.map((month, index) => (
          <Month key={index} month={month} renderDay={renderDay} />
        ))}
      </div>
    </div>
  );

  function renderDay(date: string) {
    const isEnd = date === from || date === to;
    const isSelected = isEnd || Boolean(from && to && date > from && date < to);
    return (
      <button
        key={date}
        ref={date === activeDay ? activeDayRef : undefined}
        type="button"
        role="gridcell"
        className={classNames(
          styles.day,
          isEnd && styles.end,
          isSelected && !isEnd && styles.between,
        )}
        aria-label={formatFullDate(date)}
        aria-selected={isSelected}
        aria-current={date === today() ? 'date' : undefined}
        tabIndex={date === activeDay ? 0 : -1}
        disabled={date !== clamp(date, min, max)}
        onClick={() => {
          goTo(date);
          onPick(date);
        }}
        onFocus={() => onReach?.(date)}
        onMouseEnter={() => onReach?.(date)}
      >
        {dayOf(date)}
      </button>
    );
  }
}

function dayForKey(day: string, { key, shiftKey }: KeyboardEvent) {
  switch (key) {
    case 'ArrowLeft':
      return addDays(day, -1);
    case 'ArrowRight':
      return addDays(day, 1);
    case 'ArrowUp':
      return addDays(day, -7);
    case 'ArrowDown':
      return addDays(day, 7);
    case 'Home':
      return addDays(day, -weekdayOf(day));
    case 'End':
      return addDays(day, 6 - weekdayOf(day));
    case 'PageUp':
      return addMonths(day, shiftKey ? -12 : -1);
    case 'PageDown':
      return addMonths(day, shiftKey ? 12 : 1);
  }
}

interface PageButtonProps {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: string;
}

function PageButton({ label, disabled, onClick, children }: PageButtonProps) {
  return (
    <button
      type="button"
      className={styles.page}
      aria-label={label}
      // Stays focusable, so that focus isn't lost on reaching the last month.
      aria-disabled={disabled}
      onClick={disabled ? undefined : onClick}
    >
      {children}
    </button>
  );
}

interface MonthProps {
  month: string;
  renderDay: (date: string) => ReactNode;
}

function Month({ month, renderDay }: MonthProps) {
  const nameId = useId();
  return (
    <div>
      <div id={nameId} className={styles.name} aria-live="polite">
        {formatMonth(month)}
      </div>
      <div role="grid" aria-labelledby={nameId} className={styles.grid}>
        <div role="row" className={styles.week}>
          {weekdays.map((name) => (
            <span
              key={name}
              role="columnheader"
              aria-label={name}
              className={styles.weekday}
            >
              {name.slice(0, 2)}
            </span>
          ))}
        </div>
        {weeksOf(month).map((week, index) => (
          <div key={index} role="row" className={styles.week}>
            {week.map((date, weekday) =>
              date ? renderDay(date) : <span key={weekday} role="gridcell" />,
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

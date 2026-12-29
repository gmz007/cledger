import { forwardRef, useRef, useState } from 'react';
import { Button } from '../Button/Button.js';
import { Calendar } from './Calendar.js';
import { DateControl, type DateControlOptions } from './DateControl.js';
import styles from './DateControl.module.scss';
import { formatDate } from './dates.js';

export interface DatePickerProps extends DateControlOptions {
  /** The chosen day, such as 2026-09-12. Pass null for no choice. */
  value?: string | null;
  /** The starting day, when the picker keeps its own state. */
  defaultValue?: string;
  /** Null means that the date was cleared. */
  onChange?: (value: string | null) => void;
  /** Sends the day under this name when a surrounding form is submitted. */
  name?: string;
}

export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(
  function DatePicker(
    {
      value,
      defaultValue,
      onChange,
      min,
      max,
      name,
      placeholder = 'Choose a date',
      required,
      ...props
    },
    ref,
  ) {
    const initialValue = defaultValue ?? null;
    const [ownValue, setOwnValue] = useState(initialValue);
    const [open, setOpen] = useState(false);
    const activeDayRef = useRef<HTMLButtonElement>(null);
    // An empty string means no date too, as in a native date input.
    const date = (value === undefined ? ownValue : value) || undefined;

    function choose(next: string | null) {
      setOpen(false);
      setOwnValue(next);
      if (next !== (date ?? null)) onChange?.(next);
    }

    return (
      <DateControl
        ref={ref}
        text={date && formatDate(date)}
        formValues={[[name, date]]}
        onFormReset={() => setOwnValue(initialValue)}
        open={open}
        onOpenChange={setOpen}
        popupLabel="Choose a date"
        initialFocus={activeDayRef}
        placeholder={placeholder}
        required={required}
        {...props}
      >
        <Calendar
          from={date}
          to={date}
          min={min}
          max={max}
          onPick={choose}
          activeDayRef={activeDayRef}
        />
        {date && !required && (
          <div className={styles.footer}>
            <Button
              variant="text"
              className={styles.clear}
              onClick={() => choose(null)}
            >
              Clear
            </Button>
          </div>
        )}
      </DateControl>
    );
  },
);

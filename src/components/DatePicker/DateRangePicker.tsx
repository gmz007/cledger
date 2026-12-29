import {
  forwardRef,
  useCallback,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from 'react';
import { flushSync } from 'react-dom';
import { Field as BaseField } from '@base-ui/react/field';
import { Popover } from '@base-ui/react/popover';
import { classNames } from '../classNames.js';
import { showFullText } from '../showFullText.js';
import { useFormReset } from '../useFormReset.js';
import { usePopupBlur } from '../usePopupBlur.js';
import { Calendar } from './Calendar.js';
import { formatDate } from './dates.js';
import { DatePopup } from './DatePopup.js';
import styles from './DateRangePicker.module.scss';
import { FormInputs } from './FormInputs.js';
import {
  isComplete,
  withDay,
  type DateRange,
  type RangeDraft,
  type RangeEnd,
} from './range.js';

export type { DateRange };

export interface DateRangePickerProps extends Omit<
  ComponentPropsWithoutRef<'div'>,
  'children' | 'defaultValue' | 'onChange'
> {
  /** The chosen range. Pass null for no choice. */
  value?: DateRange | null;
  /** The starting range, when the picker keeps its own state. */
  defaultValue?: DateRange;
  /**
   * Runs when a day is chosen that makes or changes a whole range. Null means
   * that the range was cleared.
   */
  onChange?: (value: DateRange | null) => void;
  /** The earliest day that can be chosen. */
  min?: string;
  /** The latest day that can be chosen. */
  max?: string;
  /** Shown in each half without a date. */
  placeholder?: string;
  /** Sends the first day under this name when a form is submitted. */
  fromName?: string;
  /** Sends the last day under this name when a form is submitted. */
  toName?: string;
  /** The ID of the form it belongs to, when that isn't around it. */
  form?: string;
  /** Stops a form from being submitted without a choice, and hides Clear. */
  required?: boolean;
  disabled?: boolean;
}

export const DateRangePicker = forwardRef<HTMLDivElement, DateRangePickerProps>(
  function DateRangePicker(
    {
      value,
      defaultValue,
      onChange,
      min,
      max,
      placeholder = 'Choose a date',
      fromName,
      toName,
      form,
      required,
      disabled,
      className,
      onBlur,
      onFocus,
      ...props
    },
    ref,
  ) {
    const initialValue = defaultValue ?? null;
    const [ownValue, setOwnValue] = useState(initialValue);
    const range = value === undefined ? ownValue : value;

    const [open, setOpen] = useState(false);
    /** The half that the next day is for. */
    const [end, setEnd] = useState<RangeEnd>('from');
    /** The half that was clicked, where the calendar starts. */
    const [startEnd, setStartEnd] = useState<RangeEnd>('from');
    const [draft, setDraft] = useState<RangeDraft>({});
    /** The day the pointer or focus is on, for a preview of the range. */
    const [reached, setReached] = useState<string | null>(null);
    const shown = open ? draft : (range ?? {});
    const preview = reached ? withDay(draft, end, reached) : draft;

    const triggerIds = { from: useId(), to: useId() };
    const boxRef = useRef<HTMLDivElement>(null);
    const fromRef = useRef<HTMLButtonElement>(null);
    const activeDayRef = useRef<HTMLButtonElement>(null);
    const formInput = useRef<HTMLInputElement>(null);
    const {
      popupRef,
      handleControlBlur,
      handleControlFocus,
      handlePopupFocusOut,
    } = usePopupBlur(onBlur);
    useFormReset(
      formInput,
      useCallback(() => setOwnValue(initialValue), [initialValue]),
    );

    function openAt(nextEnd: RangeEnd) {
      flushSync(() => {
        if (!open) setDraft(range ?? {});
        setOpen(true);
        setEnd(nextEnd);
        setStartEnd(nextEnd);
        setReached(null);
      });
      // The popup takes focus when it opens, but not when it is open already.
      activeDayRef.current?.focus();
    }

    function change(next: DateRange | null) {
      setOwnValue(next);
      if (next?.from !== range?.from || next?.to !== range?.to) {
        onChange?.(next);
      }
    }

    function pick(day: string) {
      const next = withDay(draft, end, day);
      setDraft(next);
      setReached(null);
      if (isComplete(next)) change(next);

      // After a new first day the last one can change too, so it stays open.
      const isDone = isComplete(next) && (end === 'to' || !draft.from);
      if (isDone) setOpen(false);
      else setEnd(end === 'from' ? 'to' : 'from');
    }

    function clear() {
      setOpen(false);
      change(null);
    }

    return (
      <Popover.Root
        open={open}
        triggerId={triggerIds[end]}
        onOpenChange={(nextOpen, { reason, trigger }) => {
          if (reason === 'focus-out') handlePopupFocusOut();
          if (nextOpen) openAt(trigger?.id === triggerIds.to ? 'to' : 'from');
          else setOpen(false);
        }}
      >
        <BaseField.Control
          ref={fromRef}
          id={triggerIds.from}
          disabled={disabled}
          // The label of a Field names both halves, and a click on it goes to
          // the first one.
          render={(
            { 'aria-labelledby': labelledBy, ...fieldProps },
            { disabled: isDisabled },
          ) => (
            <div
              ref={ref}
              role="group"
              aria-labelledby={labelledBy}
              className={classNames(styles.range, className)}
              onBlur={(event) => {
                // Firefox shows its message about a missing choice until the
                // form input loses focus. The first half holds the focus for
                // it, so pass this on.
                formInput.current?.dispatchEvent(new Event('blur'));
                handleControlBlur(event);
              }}
              onFocus={(event) => {
                handleControlFocus();
                onFocus?.(event);
              }}
              {...props}
            >
              <div ref={boxRef} className={styles.box}>
                {renderHalf('from', 'From', fieldProps)}
                {renderHalf('to', 'To', {
                  id: triggerIds.to,
                  disabled: isDisabled,
                  'aria-describedby': fieldProps['aria-describedby'],
                  'aria-invalid': fieldProps['aria-invalid'],
                })}
              </div>
            </div>
          )}
        />
        <FormInputs
          ref={formInput}
          values={[
            [fromName, range?.from],
            [toName, range?.to],
          ]}
          form={form}
          required={required}
          disabled={disabled}
          onFocus={() => fromRef.current?.focus()}
        />
        <DatePopup
          popupRef={popupRef}
          label="Choose dates"
          anchor={boxRef}
          activeDayRef={activeDayRef}
          hint={end === 'from' ? 'Choose the first day' : 'Choose the last day'}
          onClear={isComplete(draft) && !required ? clear : undefined}
        >
          <Calendar
            // Moves to the date of the other half when that is clicked.
            key={startEnd}
            monthCount={2}
            from={preview.from}
            to={preview.to}
            startDay={draft[startEnd]}
            min={min}
            max={max}
            onPick={pick}
            onReach={setReached}
            activeDayRef={activeDayRef}
          />
        </DatePopup>
      </Popover.Root>
    );

    function renderHalf(
      half: RangeEnd,
      label: string,
      controlProps: ComponentPropsWithoutRef<'button'>,
    ) {
      const date = shown[half];
      return (
        <Popover.Trigger
          {...controlProps}
          // Unlike a button, it has a value that screen readers read out.
          role="combobox"
          aria-label={label}
          aria-required={required || undefined}
          className={classNames(styles.half, styles[half])}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault();
              openAt(half);
            }
          }}
        >
          <span className={styles.label} aria-hidden>
            {label}
          </span>
          <span
            className={styles.value}
            data-placeholder={date ? undefined : ''}
            onMouseEnter={showFullText}
          >
            {date ? formatDate(date) : placeholder}
          </span>
          {half === 'to' && (
            <span className={styles.caret} aria-hidden>
              ▾
            </span>
          )}
        </Popover.Trigger>
      );
    }
  },
);

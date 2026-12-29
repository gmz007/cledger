import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from 'react';
import { Field as BaseField } from '@base-ui/react/field';
import { Popover } from '@base-ui/react/popover';
import { classNames } from '../classNames.js';
import { showFullText } from '../showFullText.js';
import { useFormReset } from '../useFormReset.js';
import { usePopupBlur } from '../usePopupBlur.js';
import { Calendar } from './Calendar.js';
import styles from './DatePicker.module.scss';
import { formatDate } from './dates.js';
import { DatePopup } from './DatePopup.js';
import { FormInputs } from './FormInputs.js';

export interface DatePickerProps extends Omit<
  ComponentPropsWithoutRef<'button'>,
  'children' | 'defaultValue' | 'onChange' | 'type' | 'value'
> {
  /** The chosen day, such as 2026-09-12. Pass null for no choice. */
  value?: string | null;
  /** The starting day, when the picker keeps its own state. */
  defaultValue?: string;
  /** Null means that the date was cleared. */
  onChange?: (value: string | null) => void;
  /** The earliest day that can be chosen. */
  min?: string;
  /** The latest day that can be chosen. */
  max?: string;
  placeholder?: string;
  /** Sends the day under this name when a surrounding form is submitted. */
  name?: string;
  /** Stops a form from being submitted without a choice, and hides Clear. */
  required?: boolean;
}

export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(
  function DatePicker(
    {
      value,
      defaultValue,
      onChange,
      min,
      max,
      placeholder = 'Choose a date',
      name,
      form,
      required,
      disabled,
      className,
      onBlur,
      onFocus,
      onKeyDown,
      ...props
    },
    ref,
  ) {
    const initialValue = defaultValue ?? null;
    const [ownValue, setOwnValue] = useState(initialValue);
    const [open, setOpen] = useState(false);
    // An empty string means no date too, as in a native date input.
    const date = (value === undefined ? ownValue : value) || undefined;

    const triggerRef = useRef<HTMLButtonElement>(null);
    useImperativeHandle(ref, () => triggerRef.current!);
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

    function choose(next: string | null) {
      setOpen(false);
      setOwnValue(next);
      if (next !== (date ?? null)) onChange?.(next);
    }

    return (
      <Popover.Root
        open={open}
        onOpenChange={(nextOpen, { reason }) => {
          if (reason === 'focus-out') handlePopupFocusOut();
          setOpen(nextOpen);
        }}
      >
        <Popover.Trigger
          ref={triggerRef}
          // Field.Control connects it to the label and the error of a Field.
          render={<BaseField.Control render={<button />} />}
          // Unlike a button, it has a value that screen readers read out.
          role="combobox"
          aria-required={required || undefined}
          form={form}
          disabled={disabled}
          className={classNames(styles.trigger, className)}
          onBlur={(event) => {
            // Firefox shows its message about a missing choice until the form
            // input loses focus. The trigger holds the focus for it, so pass
            // this on.
            formInput.current?.dispatchEvent(new Event('blur'));
            handleControlBlur(event);
          }}
          onFocus={(event) => {
            handleControlFocus();
            onFocus?.(event);
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault();
              setOpen(true);
            }
          }}
          {...props}
        >
          <span
            className={styles.value}
            data-placeholder={date ? undefined : ''}
            onMouseEnter={showFullText}
          >
            {date ? formatDate(date) : placeholder}
          </span>
          <span className={styles.caret} aria-hidden>
            ▾
          </span>
        </Popover.Trigger>
        <FormInputs
          ref={formInput}
          values={[[name, date]]}
          form={form}
          required={required}
          disabled={disabled}
          onFocus={() => triggerRef.current?.focus()}
        />
        <DatePopup
          popupRef={popupRef}
          label="Choose a date"
          activeDayRef={activeDayRef}
          onClear={date && !required ? () => choose(null) : undefined}
        >
          <Calendar
            from={date}
            to={date}
            min={min}
            max={max}
            onPick={choose}
            activeDayRef={activeDayRef}
          />
        </DatePopup>
      </Popover.Root>
    );
  },
);

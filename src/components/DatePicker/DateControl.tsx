import {
  forwardRef,
  useImperativeHandle,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
  type RefObject,
} from 'react';
import { Field as BaseField } from '@base-ui/react/field';
import { Popover } from '@base-ui/react/popover';
import { classNames } from '../classNames.js';
import { showFullText } from '../showFullText.js';
import { useFormReset } from '../useFormReset.js';
import { usePopupBlur } from '../usePopupBlur.js';
import styles from './DateControl.module.scss';

/** What both date pickers accept, apart from their value. */
export interface DateControlOptions extends Omit<
  ComponentPropsWithoutRef<'button'>,
  'children' | 'defaultValue' | 'name' | 'onChange' | 'type' | 'value'
> {
  /** The earliest day that can be chosen, such as 2026-09-01. */
  min?: string;
  /** The latest day that can be chosen. */
  max?: string;
  placeholder?: string;
  /** Stops a form from being submitted without a choice, and hides Clear. */
  required?: boolean;
}

interface DateControlProps extends Omit<DateControlOptions, 'min' | 'max'> {
  /** The chosen value in words, if there is one. */
  text: string | undefined;
  /** What a surrounding form is sent, as pairs of a name and a value. */
  formValues: [name: string | undefined, value: string | undefined][];
  onFormReset: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  popupLabel: string;
  initialFocus: RefObject<HTMLElement | null>;
  /** The calendar. It starts afresh each time it opens. */
  children: ReactNode;
}

/** The button that shows a date, and the popup with the calendar. */
export const DateControl = forwardRef<HTMLButtonElement, DateControlProps>(
  function DateControl(
    {
      text,
      formValues,
      onFormReset,
      open,
      onOpenChange,
      popupLabel,
      initialFocus,
      children,
      placeholder,
      required,
      disabled,
      form,
      className,
      onBlur,
      onFocus,
      onKeyDown,
      ...props
    },
    ref,
  ) {
    const triggerRef = useRef<HTMLButtonElement>(null);
    useImperativeHandle(ref, () => triggerRef.current!);
    const formInput = useRef<HTMLInputElement>(null);
    const {
      popupRef,
      handleTriggerBlur,
      handleTriggerFocus,
      handlePopupFocusOut,
    } = usePopupBlur(onBlur);
    useFormReset(formInput, onFormReset);

    return (
      <Popover.Root
        open={open}
        onOpenChange={(nextOpen, { reason }) => {
          if (reason === 'focus-out') handlePopupFocusOut();
          onOpenChange(nextOpen);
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
            handleTriggerBlur(event);
          }}
          onFocus={(event) => {
            handleTriggerFocus();
            onFocus?.(event);
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault();
              onOpenChange(true);
            }
          }}
          {...props}
        >
          <span
            className={styles.value}
            data-placeholder={text ? undefined : ''}
            onMouseEnter={showFullText}
          >
            {text ?? placeholder}
          </span>
          <span className={styles.caret} aria-hidden>
            ▾
          </span>
        </Popover.Trigger>
        {formValues.map(([name, value = ''], index) => (
          <input
            key={index}
            ref={index === 0 ? formInput : undefined}
            className={styles.formInput}
            tabIndex={-1}
            aria-hidden
            autoComplete="off"
            name={name}
            form={form}
            value={value}
            required={required}
            disabled={disabled}
            // The browser focuses it when the choice is missing.
            onFocus={() => triggerRef.current?.focus()}
            onChange={() => {}}
          />
        ))}
        <Popover.Portal>
          <Popover.Positioner
            ref={popupRef}
            className={styles.positioner}
            align="start"
            sideOffset={4}
          >
            <Popover.Popup
              className={styles.popup}
              aria-label={popupLabel}
              initialFocus={initialFocus}
            >
              {children}
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    );
  },
);

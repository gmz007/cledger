import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type FocusEvent,
  type ForwardedRef,
  type ReactElement,
  type RefAttributes,
} from 'react';
import { Select as BaseSelect } from '@base-ui/react/select';
import { classNames } from '../classNames.js';
import styles from './Select.module.scss';

export interface SelectOption<Value extends string = string> {
  value: Value;
  label: string;
  disabled?: boolean;
}

export interface SelectProps<Value extends string = string> extends Omit<
  ComponentPropsWithoutRef<'button'>,
  'children' | 'defaultValue' | 'onChange' | 'type' | 'value'
> {
  options: readonly SelectOption<Value>[];
  /** The chosen value. Pass null for no choice. */
  value?: Value | null;
  /** The starting value, when the select keeps its own state. */
  defaultValue?: Value;
  onChange?: (value: Value) => void;
  placeholder?: string;
  /** Sends the value under this name when a surrounding form is submitted. */
  name?: string;
}

function SelectWithRef<Value extends string>(
  {
    options,
    value,
    defaultValue,
    onChange,
    onBlur,
    onFocus,
    placeholder = 'Select',
    disabled,
    name,
    form,
    className,
    ...props
  }: SelectProps<Value>,
  ref: ForwardedRef<HTMLButtonElement>,
) {
  const initialValue = defaultValue ?? null;
  const [ownValue, setOwnValue] = useState(initialValue);
  const formInput = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const blurIntoList = useRef<FocusEvent<HTMLButtonElement> | null>(null);

  // Resetting a form restores its native inputs, so do the same here.
  useEffect(() => {
    function restore(event: Event) {
      if (!event.defaultPrevented && event.target === formInput.current?.form) {
        setOwnValue(initialValue);
      }
    }
    document.addEventListener('reset', restore);
    return () => document.removeEventListener('reset', restore);
  }, [initialValue]);

  function handleBlur(event: FocusEvent<HTMLButtonElement>) {
    // Opening the list moves focus into it, which isn't leaving the select.
    // Keep the event for when focus leaves the list without coming back here.
    if (list.current?.contains(event.relatedTarget)) {
      blurIntoList.current = event;
    } else {
      onBlur?.(event);
    }
  }

  function handleFocus(event: FocusEvent<HTMLButtonElement>) {
    blurIntoList.current = null;
    onFocus?.(event);
  }

  function handleLeavingList() {
    const event = blurIntoList.current;
    const focused = document.activeElement;
    // Shift+Tab closes the list just before focus moves back to the select.
    if (!event || focused === event.target || list.current?.contains(focused)) {
      return;
    }
    blurIntoList.current = null;
    onBlur?.(event);
  }

  return (
    <BaseSelect.Root<Value>
      items={options}
      value={value === undefined ? ownValue : value}
      onValueChange={(next) => {
        // Null means "cleared", which this select has no way to do.
        if (next === null) return;
        setOwnValue(next);
        onChange?.(next);
      }}
      onOpenChange={(_open, { reason }) => {
        if (reason === 'focus-out') handleLeavingList();
      }}
      disabled={disabled}
      name={name}
      form={form}
      inputRef={formInput}
    >
      <BaseSelect.Trigger
        ref={ref}
        className={classNames(styles.trigger, className)}
        onBlur={handleBlur}
        onFocus={handleFocus}
        {...props}
      >
        <BaseSelect.Value className={styles.value} placeholder={placeholder} />
        <BaseSelect.Icon className={styles.caret}>▾</BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner
          ref={list}
          className={styles.positioner}
          sideOffset={4}
          alignItemWithTrigger={false}
        >
          <BaseSelect.Popup className={styles.popup}>
            <BaseSelect.List>
              {options.map((option) => (
                <BaseSelect.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className={styles.option}
                >
                  <BaseSelect.ItemText>{option.label}</BaseSelect.ItemText>
                  <BaseSelect.ItemIndicator className={styles.check}>
                    ✓
                  </BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}

// forwardRef drops the type parameter, so this puts it back.
export const Select = forwardRef(SelectWithRef) as <
  Value extends string = string,
>(
  props: SelectProps<Value> & RefAttributes<HTMLButtonElement>,
) => ReactElement;

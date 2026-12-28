import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ForwardedRef,
  type ReactElement,
  type RefAttributes,
} from 'react';
import { Select as BaseSelect } from '@base-ui/react/select';
import { classNames } from '../classNames.js';
import { showFullText } from '../showFullText.js';
import styles from './Select.module.scss';
import { useSelectBlur } from './useSelectBlur.js';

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
  /** Stops a surrounding form from being submitted without a choice. */
  required?: boolean;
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
    required,
    className,
    ...props
  }: SelectProps<Value>,
  ref: ForwardedRef<HTMLButtonElement>,
) {
  const initialValue = defaultValue ?? null;
  const [ownValue, setOwnValue] = useState(initialValue);
  const formInput = useRef<HTMLInputElement>(null);
  const { listRef, handleTriggerBlur, handleTriggerFocus, handleListFocusOut } =
    useSelectBlur(onBlur);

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
        if (reason === 'focus-out') handleListFocusOut();
      }}
      disabled={disabled}
      name={name}
      form={form}
      required={required}
      inputRef={formInput}
    >
      <BaseSelect.Trigger
        ref={ref}
        className={classNames(styles.trigger, className)}
        onBlur={(event) => {
          // Firefox shows its message about a missing choice until the form
          // input loses focus. Select holds the focus for it, so pass this on.
          formInput.current?.dispatchEvent(new Event('blur'));
          handleTriggerBlur(event);
        }}
        onFocus={(event) => {
          handleTriggerFocus();
          onFocus?.(event);
        }}
        {...props}
      >
        <BaseSelect.Value
          className={styles.value}
          onMouseEnter={showFullText}
          placeholder={placeholder}
        />
        <BaseSelect.Icon className={styles.caret}>▾</BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner
          ref={listRef}
          className={styles.positioner}
          sideOffset={4}
          alignItemWithTrigger={false}
        >
          <BaseSelect.Popup className={styles.popup}>
            {options.length === 0 && (
              <div className={styles.none} role="status">
                No options
              </div>
            )}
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

import { Select as BaseSelect } from '@base-ui/react/select';
import { classNames } from '../classNames';
import styles from './Select.module.scss';

export interface SelectOption<Value extends string = string> {
  value: Value;
  label: string;
  disabled?: boolean;
}

export interface SelectProps<Value extends string = string> {
  options: readonly SelectOption<Value>[];
  /** The chosen value. Pass null for no choice. */
  value?: Value | null;
  /** The starting value, when the select keeps its own state. */
  defaultValue?: Value;
  onChange?: (value: Value) => void;
  placeholder?: string;
  disabled?: boolean;
  /** Sends the value under this name when a surrounding form is submitted. */
  name?: string;
  className?: string;
  /** Needed only when the select isn't inside a Field. */
  'aria-label'?: string;
}

export function Select<Value extends string = string>({
  options,
  value,
  defaultValue,
  onChange,
  placeholder = 'Select',
  disabled,
  name,
  className,
  'aria-label': ariaLabel,
}: SelectProps<Value>) {
  return (
    <BaseSelect.Root<Value>
      items={options}
      value={value}
      defaultValue={defaultValue}
      // Null means "cleared", which this select has no way to do.
      onValueChange={(next) => next !== null && onChange?.(next)}
      disabled={disabled}
      name={name}
    >
      <BaseSelect.Trigger
        className={classNames(styles.trigger, className)}
        aria-label={ariaLabel}
      >
        <BaseSelect.Value className={styles.value} placeholder={placeholder} />
        <BaseSelect.Icon className={styles.caret}>▾</BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner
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

import {
  forwardRef,
  useCallback,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ForwardedRef,
  type ReactElement,
  type ReactNode,
  type RefAttributes,
} from 'react';
import { Field } from '@base-ui/react/field';
import { Radio } from '@base-ui/react/radio';
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import { classNames } from '../classNames.js';
import { useFormReset } from '../useFormReset.js';
import styles from './RadioGroup.module.scss';

export interface RadioOption<Value extends string = string> {
  value: Value;
  label: ReactNode;
  /** What choosing it means. Shown under the label. */
  help?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps<Value extends string = string> extends Omit<
  ComponentPropsWithoutRef<'div'>,
  'children' | 'defaultValue' | 'onChange'
> {
  options: readonly RadioOption<Value>[];
  /** The chosen value. Pass null for no choice. */
  value?: Value | null;
  /** The starting value, when the group keeps its own state. */
  defaultValue?: Value;
  onChange?: (value: Value) => void;
  disabled?: boolean;
  /** Sends the value under this name when a surrounding form is submitted. */
  name?: string;
  /** The ID of the form it belongs to, when that isn't around it. */
  form?: string;
  /** Stops its form from being submitted without a choice. Needs a `name`. */
  required?: boolean;
}

function RadioGroupWithRef<Value extends string>(
  {
    options,
    value,
    defaultValue,
    onChange,
    onBlur,
    className,
    ...props
  }: RadioGroupProps<Value>,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const initialValue = defaultValue ?? null;
  const [ownValue, setOwnValue] = useState<Value | null>(initialValue);
  const formInput = useRef<HTMLInputElement>(null);

  useFormReset(
    formInput,
    useCallback(() => setOwnValue(initialValue), [initialValue]),
  );

  return (
    <BaseRadioGroup<Value | null>
      ref={ref}
      inputRef={formInput}
      className={classNames(styles.group, className)}
      value={value === undefined ? ownValue : value}
      onValueChange={(next) => {
        if (next === null) return;
        setOwnValue(next);
        onChange?.(next);
      }}
      onBlur={(event) => {
        // Firefox shows its message about a missing choice until the form
        // input loses focus. The button holds the focus for it, so pass this on.
        formInput.current?.dispatchEvent(new Event('blur'));
        // Moving to another option isn't the same as leaving.
        if (!event.currentTarget.contains(event.relatedTarget)) onBlur?.(event);
      }}
      {...props}
    >
      {options.map((option) => (
        // A field of its own, so that the label and error of a surrounding
        // Field go to the group and not to each option.
        <Field.Root key={option.value}>
          <Field.Label className={styles.option}>
            <Radio.Root
              value={option.value}
              disabled={option.disabled}
              // A real button, which a disabled fieldset turns off as well.
              nativeButton
              render={<button />}
              className={styles.radio}
            />
            <span>{option.label}</span>
          </Field.Label>
          {option.help && (
            <Field.Description className={styles.help}>
              {option.help}
            </Field.Description>
          )}
        </Field.Root>
      ))}
    </BaseRadioGroup>
  );
}

// forwardRef drops the type parameter, so this puts it back.
export const RadioGroup = forwardRef(RadioGroupWithRef) as <
  Value extends string = string,
>(
  props: RadioGroupProps<Value> & RefAttributes<HTMLDivElement>,
) => ReactElement;

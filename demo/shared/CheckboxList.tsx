import { useId } from 'react';
import { Checkbox } from 'cledger';

/** Several choices from a list, with the message below all of them. */
export function CheckboxList<Value extends string>(props: {
  label: string;
  options: readonly { value: Value; label: string }[];
  values: Value[];
  onChange: (values: Value[]) => void;
  error?: string | false;
}) {
  const { label, options, values, onChange, error } = props;
  const errorId = useId();
  return (
    <fieldset
      className="checkbox-list"
      aria-describedby={error ? errorId : undefined}
    >
      <legend>{label}</legend>
      {options.map(({ value, label }) => (
        <Checkbox
          key={value}
          checked={values.includes(value)}
          aria-invalid={error ? true : undefined}
          onChange={(event) =>
            onChange(
              event.target.checked
                ? [...values, value]
                : values.filter((other) => other !== value),
            )
          }
        >
          {label}
        </Checkbox>
      ))}
      {error && (
        <p id={errorId} className="form-error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}

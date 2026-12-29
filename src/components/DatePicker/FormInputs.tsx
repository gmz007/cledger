import { forwardRef } from 'react';
import styles from './FormInputs.module.scss';

interface FormInputsProps {
  /** What a surrounding form is sent, as pairs of a name and a value. */
  values: [name: string | undefined, value: string | undefined][];
  form?: string;
  required?: boolean;
  disabled?: boolean;
  /** The browser focuses an input when its required value is missing. */
  onFocus: () => void;
}

/** Hidden inputs, which make a date picker part of a form. */
export const FormInputs = forwardRef<HTMLInputElement, FormInputsProps>(
  function FormInputs({ values, ...props }, ref) {
    return values.map(([name, value = ''], index) => (
      <input
        key={index}
        ref={index === 0 ? ref : undefined}
        className={styles.input}
        tabIndex={-1}
        aria-hidden
        autoComplete="off"
        name={name}
        value={value}
        onChange={() => {}}
        {...props}
      />
    ));
  },
);

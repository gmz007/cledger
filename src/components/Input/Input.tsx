import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { Input as BaseInput } from '@base-ui/react/input';
import { classNames } from '../classNames.js';
import styles from './Input.module.scss';

export interface InputProps extends ComponentPropsWithoutRef<'input'> {
  /** Uses the monospaced font, for IDs, amounts and other exact values. */
  mono?: boolean;
  /** A short confirmation inside the input, such as "Verified". */
  success?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { mono, success, className, ...props },
  ref,
) {
  return (
    <span
      className={classNames(
        styles.box,
        Boolean(success) && styles.success,
        className,
      )}
    >
      <BaseInput
        ref={ref}
        className={classNames(styles.input, mono && styles.mono)}
        {...props}
      />
      {success && (
        <span className={styles.note} role="status">
          {success}
        </span>
      )}
    </span>
  );
});

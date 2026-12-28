import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type MouseEvent,
} from 'react';
import { Input as BaseInput } from '@base-ui/react/input';
import { classNames } from '../classNames.js';
import { showFullText } from '../showFullText.js';
import styles from './Input.module.scss';

export interface InputProps extends ComponentPropsWithoutRef<'input'> {
  /** Uses the monospaced font, for IDs, amounts and other exact values. */
  mono?: boolean;
  /** A short confirmation inside the input, such as "Verified". */
  success?: string;
}

/** Makes the note and the border act as part of the input when pressed. */
function focusInput(event: MouseEvent<HTMLSpanElement>) {
  const input = event.currentTarget.querySelector('input')!;
  if (event.target === input) return;

  // Without this, the press would take focus away from the input again.
  event.preventDefault();
  input.focus();
  // Type at the end, as after a press beside the value. Some input types, such
  // as email, have no selection to set and report null.
  if (input.selectionEnd !== null) {
    input.setSelectionRange(input.value.length, input.value.length);
  }
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { mono, success, className, style, ...props },
  ref,
) {
  return (
    <span
      className={classNames(
        styles.box,
        Boolean(success) && styles.success,
        className,
      )}
      style={style}
      onMouseDown={focusInput}
    >
      <BaseInput
        ref={ref}
        className={classNames(styles.input, mono && styles.mono)}
        {...props}
      />
      {success && (
        <span className={styles.note} role="status" onMouseEnter={showFullText}>
          {success}
        </span>
      )}
    </span>
  );
});

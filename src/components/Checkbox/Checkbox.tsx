import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';
import { classNames } from '../classNames.js';
import { describedBy } from '../describedBy.js';
import { ErrorText } from '../ErrorText/ErrorText.js';
import styles from './Checkbox.module.scss';

export interface CheckboxProps extends Omit<
  ComponentPropsWithoutRef<'input'>,
  'type'
> {
  /** Shows that only some of the things it stands for are selected. */
  indeterminate?: boolean;
  /** What the option changes. Shown under the label. An error takes its place. */
  help?: ReactNode;
  /** What is wrong. Shown below, and marks the checkbox as invalid. */
  error?: ReactNode;
  /** The label. Without one, give the checkbox an `aria-label`. */
  children?: ReactNode;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    {
      indeterminate = false,
      help: helpText,
      error,
      className,
      style,
      children,
      'aria-describedby': description,
      ...props
    },
    ref,
  ) {
    const input = useRef<HTMLInputElement>(null);
    const help = error ? null : helpText;
    const helpId = useId();
    const errorId = useId();
    useImperativeHandle(ref, () => input.current!);

    // HTML has no attribute for this state, and a click clears it, so set it
    // after every render.
    useEffect(() => {
      input.current!.indeterminate = indeterminate;
    });

    return (
      <span className={classNames(styles.root, className)} style={style}>
        <label className={styles.label}>
          <input
            ref={input}
            type="checkbox"
            className={styles.checkbox}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy(
              description,
              Boolean(help) && helpId,
              Boolean(error) && errorId,
            )}
            {...props}
          />
          {children && <span>{children}</span>}
        </label>
        {help && (
          <span id={helpId} className={styles.help}>
            {help}
          </span>
        )}
        <ErrorText>{error && <span id={errorId}>{error}</span>}</ErrorText>
      </span>
    );
  },
);

import {
  forwardRef,
  useId,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';
import { classNames } from '../classNames.js';
import { describedBy } from '../describedBy.js';
import { ErrorText } from '../ErrorText/ErrorText.js';
import styles from './Switch.module.scss';

export interface SwitchProps extends Omit<
  ComponentPropsWithoutRef<'input'>,
  'type' | 'role'
> {
  /** What the setting changes. Shown under the label. An error takes its place. */
  help?: ReactNode;
  /** What is wrong. Shown below, and marks the switch as invalid. */
  error?: ReactNode;
  /** The label. Without one, give the switch an `aria-label`. */
  children?: ReactNode;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  {
    help: helpText,
    error,
    className,
    style,
    children,
    id,
    'aria-describedby': description,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const help = error ? null : helpText;
  const helpId = `${inputId}-help`;
  const errorId = `${inputId}-error`;

  return (
    <div className={classNames(styles.root, className)} style={style}>
      <div className={styles.setting}>
        {(children || help) && (
          <div className={styles.text}>
            {children && (
              <label htmlFor={inputId} className={styles.label}>
                {children}
              </label>
            )}
            {help && (
              <div id={helpId} className={styles.help}>
                {help}
              </div>
            )}
          </div>
        )}
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          role="switch"
          className={styles.switch}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(
            description,
            Boolean(help) && helpId,
            Boolean(error) && errorId,
          )}
          {...props}
        />
      </div>
      <ErrorText>{error && <span id={errorId}>{error}</span>}</ErrorText>
    </div>
  );
});

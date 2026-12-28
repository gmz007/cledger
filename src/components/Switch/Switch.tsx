import {
  forwardRef,
  useId,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';
import { classNames } from '../classNames.js';
import styles from './Switch.module.scss';

export interface SwitchProps extends Omit<
  ComponentPropsWithoutRef<'input'>,
  'type' | 'role'
> {
  /** What the setting changes. Shown under the label. */
  help?: ReactNode;
  /** The label. Without one, give the switch an `aria-label`. */
  children?: ReactNode;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { help, className, style, children, id, ...props },
  ref,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helpId = `${inputId}-help`;

  return (
    <div className={classNames(styles.root, className)} style={style}>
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
        aria-describedby={help ? helpId : undefined}
        {...props}
      />
    </div>
  );
});

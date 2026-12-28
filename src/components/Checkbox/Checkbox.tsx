import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';
import { classNames } from '../classNames.js';
import styles from './Checkbox.module.scss';

export interface CheckboxProps extends Omit<
  ComponentPropsWithoutRef<'input'>,
  'type'
> {
  /** Shows that only some of the things it stands for are selected. */
  indeterminate?: boolean;
  /** The label. Without one, give the checkbox an `aria-label`. */
  children?: ReactNode;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    { indeterminate = false, className, style, children, ...props },
    ref,
  ) {
    const input = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => input.current!);

    // HTML has no attribute for this state, and a click clears it, so set it
    // after every render.
    useEffect(() => {
      input.current!.indeterminate = indeterminate;
    });

    return (
      <label className={classNames(styles.root, className)} style={style}>
        <input
          ref={input}
          type="checkbox"
          className={styles.checkbox}
          {...props}
        />
        {children && <span>{children}</span>}
      </label>
    );
  },
);

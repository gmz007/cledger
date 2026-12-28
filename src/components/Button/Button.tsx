import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { classNames } from '../classNames.js';
import styles from './Button.module.scss';

export type ButtonVariant = 'primary' | 'secondary' | 'destructive' | 'text';

export interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  /** How much emphasis the button carries. Defaults to `secondary`. */
  variant?: ButtonVariant;
}

// forwardRef is still needed for React 18.
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    // The browser default is "submit", which sends a surrounding form by surprise.
    { variant = 'secondary', type = 'button', className, ...props },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        className={classNames(styles.button, styles[variant], className)}
        {...props}
      />
    );
  },
);

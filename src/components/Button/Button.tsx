import { forwardRef, useState, type ComponentPropsWithoutRef } from 'react';
import { classNames } from '../classNames.js';
import styles from './Button.module.scss';

export type ButtonVariant = 'primary' | 'secondary' | 'destructive' | 'text';

export interface ButtonProps extends ComponentPropsWithoutRef<'button'> {
  /** How much emphasis the button carries. Defaults to `secondary`. */
  variant?: ButtonVariant;
  /**
   * Shows that the action is running, and blocks another click. The button
   * keeps its width and the focus.
   */
  loading?: boolean;
}

// forwardRef is still needed for React 18.
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    // The browser default is "submit", which sends a surrounding form by surprise.
    {
      variant = 'secondary',
      type = 'button',
      disabled = false,
      loading = false,
      className,
      onClick,
      onFocus,
      onBlur,
      children,
      ...props
    },
    ref,
  ) {
    // The browser takes the focus from a disabled button. One that is disabled
    // while it has the focus, such as Next on the last page, keeps it until the
    // person moves on, and only then becomes disabled for the browser too.
    const [hasFocus, setHasFocus] = useState(false);
    // One that is loading stays in the tab order, as it will be back soon.
    const isDisabled = disabled && !hasFocus && !loading;
    const onlyLooksDisabled = (disabled || loading) && !isDisabled;

    return (
      <button
        ref={ref}
        type={type}
        className={classNames(
          styles.button,
          styles[variant],
          loading && styles.loading,
          className,
        )}
        {...props}
        // A menu or a popover may open on these instead of on a click.
        {...(onlyLooksDisabled && {
          onPointerDown: undefined,
          onMouseDown: undefined,
          onKeyDown: undefined,
        })}
        disabled={isDisabled}
        aria-disabled={onlyLooksDisabled || props['aria-disabled']}
        aria-busy={loading || props['aria-busy']}
        onClick={(event) => {
          if (onlyLooksDisabled) {
            // Also stops it from submitting a form.
            event.preventDefault();
            event.stopPropagation();
            return;
          }
          onClick?.(event);
        }}
        onFocus={(event) => {
          setHasFocus(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          // It is still the active element when the person leaves the window.
          if (document.activeElement !== event.currentTarget) {
            setHasFocus(false);
          }
          onBlur?.(event);
        }}
      >
        {children}
      </button>
    );
  },
);

import { useLayoutEffect, useRef } from 'react';

/** Runs right after the value changes, but not when it is first shown. */
export function useOnChange(value: string, onChange: () => void) {
  const shownValue = useRef(value);

  // Runs before a screen moves the focus, which may scroll to a field.
  useLayoutEffect(() => {
    if (shownValue.current === value) return;
    shownValue.current = value;
    onChange();
  }, [value, onChange]);
}

/** Focuses the page if the link or button that had the focus is gone. */
export function focusPageIfLost() {
  if (document.activeElement === document.body) {
    document.querySelector('main')?.focus({ preventScroll: true });
  }
}

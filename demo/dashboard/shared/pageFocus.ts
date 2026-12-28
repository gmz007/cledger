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

function focusPage() {
  document.querySelector('main')?.focus({ preventScroll: true });
}

/** Focuses the page if the link or button that had the focus is gone. */
export function focusPageIfLost() {
  if (document.activeElement === document.body) focusPage();
}

/** Focuses a link on the page that is shown next, or else that page. */
export function focusLinkAfterChange(href: string) {
  // The page listens first. So by now it is shown, and the drawer that closed
  // has moved the focus, which would be to the first button of the page.
  function focusLink() {
    focusPage();
    // Does nothing if the link is on a tab that isn't open.
    document.querySelector<HTMLElement>(`main a[href="${href}"]`)?.focus();
  }
  window.addEventListener('hashchange', focusLink, { once: true });
}

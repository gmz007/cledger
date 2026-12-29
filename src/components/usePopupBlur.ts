import { useRef, type FocusEvent, type FocusEventHandler } from 'react';

/**
 * Calls `onBlur` once focus has left a control and its popup. Opening the popup
 * moves focus from the control into it, so the control's own blur event isn't
 * the same as leaving.
 */
export function usePopupBlur<Control extends HTMLElement>(
  onBlur: FocusEventHandler<Control> | undefined,
) {
  const popupRef = useRef<HTMLDivElement>(null);
  /** The control's blur event, held back while focus is in the popup. */
  const held = useRef<{ event: FocusEvent<Control>; control: Control }>(null);

  function handleControlBlur(event: FocusEvent<Control>) {
    const control = event.currentTarget;
    // A control can have several parts that take focus.
    if (control.contains(event.relatedTarget)) return;

    if (popupRef.current?.contains(event.relatedTarget)) {
      held.current = { event, control };
    } else {
      onBlur?.(event);
    }
  }

  function handleControlFocus() {
    held.current = null;
  }

  /** For when the popup closes because focus moved out of it. */
  function handlePopupFocusOut() {
    if (!held.current) return;
    const { event, control } = held.current;
    // Focus is still on its way, and can go back to the control.
    setTimeout(() => {
      const focused = document.activeElement;
      if (control.contains(focused) || popupRef.current?.contains(focused)) {
        return;
      }
      held.current = null;
      onBlur?.(event);
    });
  }

  return {
    popupRef,
    handleControlBlur,
    handleControlFocus,
    handlePopupFocusOut,
  };
}

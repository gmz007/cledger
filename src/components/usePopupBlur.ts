import { useRef, type FocusEvent, type FocusEventHandler } from 'react';

type TriggerFocusEvent = FocusEvent<HTMLButtonElement>;

/**
 * Calls `onBlur` once focus has left a control and its popup. Opening the popup
 * moves focus from the trigger into it, so the trigger's own blur event isn't
 * the same as leaving.
 */
export function usePopupBlur(
  onBlur: FocusEventHandler<HTMLButtonElement> | undefined,
) {
  const popupRef = useRef<HTMLDivElement>(null);
  /** The trigger's blur event, held back while focus is in the popup. */
  const heldBlur = useRef<TriggerFocusEvent | null>(null);

  function handleTriggerBlur(event: TriggerFocusEvent) {
    if (popupRef.current?.contains(event.relatedTarget)) {
      heldBlur.current = event;
    } else {
      onBlur?.(event);
    }
  }

  function handleTriggerFocus() {
    heldBlur.current = null;
  }

  /** For when the popup closes because focus moved out of it. */
  function handlePopupFocusOut() {
    const event = heldBlur.current;
    const focused = document.activeElement;
    // Shift+Tab closes the popup just before focus moves back to the trigger.
    const staysInControl =
      focused === event?.target || popupRef.current?.contains(focused);
    if (!event || staysInControl) return;

    heldBlur.current = null;
    onBlur?.(event);
  }

  return {
    popupRef,
    handleTriggerBlur,
    handleTriggerFocus,
    handlePopupFocusOut,
  };
}

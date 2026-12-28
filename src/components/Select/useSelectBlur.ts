import { useRef, type FocusEvent, type FocusEventHandler } from 'react';

type TriggerFocusEvent = FocusEvent<HTMLButtonElement>;

/**
 * Calls `onBlur` once focus has left the whole select. Opening the list moves
 * focus from the trigger into the list, so the trigger's own blur event isn't
 * the same as leaving.
 */
export function useSelectBlur(
  onBlur: FocusEventHandler<HTMLButtonElement> | undefined,
) {
  const listRef = useRef<HTMLDivElement>(null);
  /** The trigger's blur event, held back while focus is in the list. */
  const heldBlur = useRef<TriggerFocusEvent | null>(null);

  function handleTriggerBlur(event: TriggerFocusEvent) {
    if (listRef.current?.contains(event.relatedTarget)) {
      heldBlur.current = event;
    } else {
      onBlur?.(event);
    }
  }

  function handleTriggerFocus() {
    heldBlur.current = null;
  }

  /** For when the list closes because focus moved out of it. */
  function handleListFocusOut() {
    const event = heldBlur.current;
    const focused = document.activeElement;
    // Shift+Tab closes the list just before focus moves back to the trigger.
    const staysInSelect =
      focused === event?.target || listRef.current?.contains(focused);
    if (!event || staysInSelect) return;

    heldBlur.current = null;
    onBlur?.(event);
  }

  return { listRef, handleTriggerBlur, handleTriggerFocus, handleListFocusOut };
}

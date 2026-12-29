import { useEffect, type RefObject } from 'react';

/**
 * Calls `onReset` when the form of the input is reset. The browser only
 * restores native inputs, so a control that keeps its own value has to do the
 * same itself.
 */
export function useFormReset(
  input: RefObject<HTMLInputElement | null>,
  onReset: () => void,
) {
  useEffect(() => {
    function handleReset(event: Event) {
      if (!event.defaultPrevented && event.target === input.current?.form) {
        onReset();
      }
    }
    document.addEventListener('reset', handleReset);
    return () => document.removeEventListener('reset', handleReset);
  }, [input, onReset]);
}

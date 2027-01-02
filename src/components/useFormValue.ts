import { useCallback, useRef, useState } from 'react';
import { useFormReset } from './useFormReset.js';

/**
 * The value of a control that isn't a native input, but takes part in a form
 * through a hidden one. Without a `value` from the app, it keeps its own.
 */
export function useFormValue<Value>(
  value: Value | null | undefined,
  defaultValue: Value | undefined,
) {
  const initialValue = defaultValue ?? null;
  const [ownValue, setOwnValue] = useState<Value | null>(initialValue);
  const formInput = useRef<HTMLInputElement>(null);

  useFormReset(
    formInput,
    useCallback(() => setOwnValue(initialValue), [initialValue]),
  );

  return {
    currentValue: value === undefined ? ownValue : value,
    setOwnValue,
    /** For the hidden input. */
    formInput,
    /**
     * For when the control loses focus. Firefox shows its message about a
     * missing choice until the hidden input does, but that never has it.
     */
    blurFormInput: () => formInput.current?.dispatchEvent(new Event('blur')),
  };
}

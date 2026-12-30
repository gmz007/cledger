import { useEffect, useRef, useState } from 'react';

/**
 * Moves the focus to the first control that has an error, so that people can
 * start correcting right after a failed check.
 */
export function useErrorFocus<Form extends HTMLElement = HTMLFormElement>() {
  const formRef = useRef<Form>(null);
  const [requests, setRequests] = useState(0);

  // An effect, as the errors are only on the page after the next render.
  useEffect(() => {
    if (requests > 0 && formRef.current) focusFirst(formRef.current);
  }, [requests]);

  return {
    /** Goes on the form, or on another element around the controls. */
    formRef,
    /** Call it together with the state change that shows the errors. */
    focusFirstError: () => setRequests((count) => count + 1),
  };
}

function focusFirst(form: HTMLElement) {
  for (const invalid of form.querySelectorAll('[aria-invalid="true"]')) {
    // A group, such as RadioGroup, takes the focus on one of its options.
    const options = invalid.querySelectorAll('button, input');
    for (const control of [invalid, ...options] as HTMLElement[]) {
      control.focus();
      // One that is disabled or hidden doesn't take it.
      if (document.activeElement === control) return;
    }
  }
}

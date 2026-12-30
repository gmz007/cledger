import { useEffect, useRef, useState } from 'react';
import { useToast } from 'cledger';
import { FieldError } from './connection';
import { reloadScreen } from './useLoad';

/**
 * Makes a change through the API, then loads what is on the screen again.
 * `onDone` runs once the screen is up to date, even if the component that made
 * the change is gone.
 */
export function useChange<Input = void, Result = void>(
  save: (input: Input) => Promise<Result>,
  onDone?: (result: Result, input: Input) => void,
  /** For a change made from something that is gone, such as a toast. */
  { offersRetry = false } = {},
) {
  const toast = useToast();
  const [state, setState] = useState<{
    saving?: { input: Input };
    error?: Error;
  }>({});
  const lastRun = useRef(0);

  useEffect(() => () => void (lastRun.current += 1), []);

  /**
   * The callbacks are for what only makes sense while the component is there,
   * such as closing its dialog. They only run for the latest change.
   */
  async function run(
    input: Input,
    callbacks: {
      onSuccess?: (result: Result) => void;
      onError?: (error: Error) => void;
    } = {},
  ) {
    const thisRun = ++lastRun.current;
    const isLatest = () => thisRun === lastRun.current;
    setState({ saving: { input } });

    let result: Result;
    try {
      result = await save(input);
    } catch (reason) {
      const error = reason as Error;
      if (isLatest()) {
        setState({ error });
        callbacks.onError?.(error);
      }
      // The form shows what is wrong with a field.
      if (!fieldError(error)) showError(error, input);
      return;
    }

    // Everything, as a change also adds to the audit log and to some totals.
    await reloadScreen();
    onDone?.(result, input);
    if (isLatest()) {
      setState({});
      callbacks.onSuccess?.(result);
    }
  }

  function showError(error: Error, input: Input) {
    toast.show({
      status: 'error',
      title: 'The change wasn’t saved',
      description: `${error.message} Nothing was changed.`,
      actions: offersRetry
        ? [{ label: 'Try again', onClick: () => void run(input) }]
        : [],
    });
  }

  return {
    run,
    isSaving: state.saving !== undefined,
    /** What is being saved. */
    input: state.saving?.input,
    error: state.error,
    /** Forgets the error, or the change that is being saved. */
    reset: () => {
      lastRun.current += 1;
      setState({});
    },
  };
}

/** The same by the name of the field, for a form with more than a few. */
export const fieldErrors = (error?: Error): Record<string, string> =>
  error instanceof FieldError ? { [error.field]: error.message } : {};

/** What is wrong with a field, if that is why a change failed. */
export const fieldError = (error?: Error) =>
  error instanceof FieldError ? error.message : undefined;

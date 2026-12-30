import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from 'cledger';
import { ApiError } from '../../shared/apiClient';

/**
 * Sends a change, then loads what is on the screen again. `onDone` runs once
 * the screen is up to date, even if the component that sent it is gone. Use the
 * `onSuccess` of `mutate` for what only makes sense while it is still there,
 * such as closing its dialog.
 */
export function useChange<Input = void, Result = void>(
  send: (input: Input) => Promise<Result>,
  onDone?: (result: Result, input: Input) => void,
  /** For a change that was sent from something that is gone, such as a toast. */
  { offersRetry = false } = {},
) {
  const queryClient = useQueryClient();
  const toast = useToast();

  const change = useMutation({
    mutationFn: (input: Input) => send(input),
    onSuccess: async (result, input) => {
      // Everything, as a change also adds to the audit log and to some totals.
      await queryClient.invalidateQueries();
      onDone?.(result, input);
    },
    onError: (error, input) => {
      // The form shows what is wrong with a field.
      if (fieldError(error)) return;
      toast.show({
        status: 'error',
        title: 'The change wasn’t saved',
        description: `${error.message} Nothing was changed.`,
        actions: offersRetry
          ? [{ label: 'Try again', onClick: () => change.mutate(input) }]
          : [],
      });
    },
  });
  return change;
}

/** The same by the name of the field, for a form with more than a few. */
export const fieldErrors = (error: Error | null): Record<string, string> =>
  error instanceof ApiError && error.field
    ? { [error.field]: error.message }
    : {};

/** What is wrong with a field, if that is why a request failed. */
export const fieldError = (error: Error | null) =>
  error instanceof ApiError && error.field ? error.message : undefined;

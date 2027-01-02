import { useMemo, type ReactNode } from 'react';
import { Toast as BaseToast } from '@base-ui/react/toast';
import { classNames } from '../classNames.js';
import type { Status } from '../status.js';
import styles from './Toast.module.scss';

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  status?: Status;
  /** A short detail at the right, such as a time or "28 of 40". */
  meta?: ReactNode;
  /** The first is the main one. Each closes the toast when clicked. */
  actions?: readonly { label: string; onClick: () => void }[];
  /** Uses the dark look, for messages from the system itself. */
  dark?: boolean;
  /** The ID of a toast to replace, as `show` returned it. */
  id?: string;
}

type ToastData = Pick<ToastOptions, 'meta' | 'actions' | 'dark'>;

/** Shows toasts at the bottom right. Goes once around the app. */
export function ToastProvider({ children }: { children: ReactNode }) {
  return (
    <BaseToast.Provider timeout={6000} limit={3}>
      {children}
      <BaseToast.Portal>
        <BaseToast.Viewport
          className={styles.viewport}
          // "Notifications", the default, is a likely name for part of an app.
          aria-label="Latest notifications"
        >
          <ToastList />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  );
}

/** Shows and closes toasts. Works in any component inside ToastProvider. */
export function useToast() {
  const { add, close } = BaseToast.useToastManager<ToastData>();

  return useMemo(
    () => ({
      /** Shows a toast and returns its ID. */
      show({
        id,
        title,
        description,
        status = 'neutral',
        meta,
        actions,
        dark,
      }: ToastOptions): string {
        const isError = status === 'error';
        return add({
          id,
          title,
          description,
          type: status,
          data: { meta, actions, dark },
          // Errors, and toasts with something to do, stay until they are closed.
          timeout: isError || actions?.length ? 0 : undefined,
          // Errors are read out at once.
          priority: isError ? 'high' : 'low',
        });
      },
      close(id: string) {
        close(id);
      },
    }),
    [add, close],
  );
}

function ToastList() {
  const { toasts, close } = BaseToast.useToastManager<ToastData>();

  return toasts.map((toast) => {
    const { meta, actions = [], dark } = toast.data ?? {};
    // Only a title and its actions fit on a single line.
    const isCompact = !toast.description && !meta;

    return (
      <BaseToast.Root
        key={toast.id}
        toast={toast}
        // Nothing moves, so there is nothing to swipe.
        swipeDirection={[]}
        className={classNames(
          styles.toast,
          styles[toast.type as Status],
          isCompact && styles.compact,
          dark && styles.dark,
        )}
      >
        <BaseToast.Title className={styles.title} />
        {meta && <div className={styles.meta}>{meta}</div>}
        <BaseToast.Description className={styles.description} />
        {actions.length > 0 && (
          <div className={styles.actions}>
            {actions.map(({ label, onClick }) => (
              <button
                key={label}
                type="button"
                className={styles.action}
                onClick={() => {
                  onClick();
                  close(toast.id);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        <BaseToast.Close className={styles.close} aria-label="Close">
          ✕
        </BaseToast.Close>
      </BaseToast.Root>
    );
  });
}

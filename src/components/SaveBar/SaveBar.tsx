import {
  useId,
  useLayoutEffect,
  useRef,
  type FocusEvent,
  type ReactNode,
} from 'react';
import styles from './SaveBar.module.scss';

export interface SaveBarProps {
  /** What isn't saved, in a few words. "Unsaved changes" by default. */
  title?: ReactNode;
  /** The details, such as how many changes there are or what to correct. */
  description?: ReactNode;
  /** The buttons at the right, with the one that saves last. */
  actions: ReactNode;
}

/**
 * Stays in view at the bottom of the window while there is something to save.
 * Goes after the fields. Render it only while there are unsaved changes.
 */
export function SaveBar({
  title = 'Unsaved changes',
  description,
  actions,
}: SaveBarProps) {
  const titleId = useId();
  const bar = useRef<HTMLDivElement>(null);
  const lastFocused = useRef<HTMLElement>(null);

  function rememberFocus({ relatedTarget }: FocusEvent) {
    if (
      relatedTarget instanceof HTMLElement &&
      !bar.current?.contains(relatedTarget)
    ) {
      lastFocused.current = relatedTarget;
    }
  }

  // Saving or discarding removes the button that has the focus. Someone using
  // the keyboard then goes on from where they were before the bar.
  useLayoutEffect(() => {
    const element = bar.current;
    return () => {
      if (element?.querySelector(':focus-visible')) {
        lastFocused.current?.focus();
      }
    };
  }, []);

  // For the styles that keep a focused field and toasts clear of the bar.
  useLayoutEffect(() => {
    const element = bar.current!;
    const root = document.documentElement;
    const shareHeight = () =>
      root.style.setProperty(
        '--cl-save-bar-height',
        `${element.offsetHeight}px`,
      );
    shareHeight();
    // jsdom has no ResizeObserver, and no layout to measure either.
    if (typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(shareHeight);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={bar}
      className={styles.bar}
      role="group"
      aria-labelledby={titleId}
      onFocus={rememberFocus}
    >
      {/* Read out when the bar appears and when its text changes. */}
      <div className={styles.text} role="status">
        <span id={titleId} className={styles.title}>
          {title}
        </span>{' '}
        {description && (
          <span className={styles.description}>{description}</span>
        )}
      </div>
      <div
        className={styles.actions}
        // Leaves the focus in the field. An error that shows once the field is
        // left could otherwise move the button away before the click ends.
        onMouseDown={(event) => event.preventDefault()}
      >
        {actions}
      </div>
    </div>
  );
}

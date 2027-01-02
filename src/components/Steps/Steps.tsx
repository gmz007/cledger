import { classNames } from '../classNames.js';
import { followLink } from '../followLink.js';
import styles from './Steps.module.scss';

export interface StepItem {
  label: string;
  /** Lets people go back to the step. Leave it out if it can't be opened. */
  href?: string;
  /** Marks a step in which something is missing or went wrong. */
  problem?: boolean;
}

export interface StepsProps {
  /** Names the steps for screen readers, such as "Steps of the claim". */
  label: string;
  items: readonly StepItem[];
  /**
   * The number of the current step, counted from 1. The steps before it are
   * done. One more than there are steps means that all are.
   */
  current: number;
  /** Opens a link with the app's router, in place of a page load. */
  onNavigate?: (href: string) => void;
}

/** How far someone is in a form, or a record in its process. */
export function Steps({ label, items, current, onNavigate }: StepsProps) {
  return (
    <div className={styles.surface}>
      <ol className={styles.steps} aria-label={label}>
        {items.map((item, index) => {
          const number = index + 1;
          const isCurrent = number === current;
          const isDone = number < current;
          const state = item.problem
            ? 'needs attention'
            : isDone
              ? 'done'
              : null;
          const content = (
            <>
              <span
                className={classNames(
                  styles.mark,
                  item.problem && styles.problem,
                )}
                aria-hidden="true"
              >
                {item.problem ? '!' : isDone ? '✓' : number}
              </span>
              <span className={styles.label}>{item.label}</span>
              {state && <span className={styles.state}> ({state})</span>}
            </>
          );
          return (
            <li
              key={index}
              className={classNames(isDone && styles.done)}
              aria-current={isCurrent ? 'step' : undefined}
            >
              {item.href && !isCurrent ? (
                <a
                  className={styles.step}
                  href={item.href}
                  // The label is hidden in a narrow space.
                  title={item.label}
                  onClick={(event) => followLink(event, item.href!, onNavigate)}
                >
                  {content}
                </a>
              ) : (
                <span className={styles.step}>{content}</span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

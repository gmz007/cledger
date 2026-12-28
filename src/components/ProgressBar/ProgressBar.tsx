import { classNames } from '../classNames.js';
import styles from './ProgressBar.module.scss';

export interface ProgressBarProps {
  /** Says what is measured, for screen readers. */
  label: string;
  value: number;
  /** The value of a full bar. */
  max?: number;
  /** The percentage from which the bar turns red. */
  highAt?: number;
}

export function ProgressBar({
  label,
  value,
  max = 100,
  highAt = 90,
}: ProgressBarProps) {
  const percent = percentUsed(value, max);
  // More than the whole quota can be used, but the bar can't be more than full.
  const filled = Math.min(Math.max(percent, 0), 100);

  return (
    <div className={styles.progress}>
      <div
        className={styles.track}
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={filled}
        aria-valuetext={`${percent}%`}
      >
        <div
          className={classNames(styles.bar, percent >= highAt && styles.high)}
          style={{ width: `${filled}%` }}
        />
      </div>
      <span className={styles.percent} aria-hidden="true">
        {percent}%
      </span>
    </div>
  );
}

/** Whole numbers, with one decimal below 1% so that a little isn't none. */
function percentUsed(value: number, max: number): number {
  // Without a quota, any use at all is all of it.
  if (max <= 0) return value > 0 ? 100 : 0;
  const percent = (value / max) * 100;
  return percent < 1 ? Math.round(percent * 10) / 10 : Math.round(percent);
}

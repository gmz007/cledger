import { classNames } from '../classNames.js';
import styles from './Skeleton.module.scss';

export interface SkeletonProps {
  /** Any CSS width. Fills the space without one. */
  width?: number | string;
  /** Any CSS height, for something other than a line of text. */
  height?: number | string;
  /** Uses the thinner, lighter bar, for a second line. */
  secondary?: boolean;
}

/** A bar in place of text that is loading. Screen readers skip it. */
export function Skeleton({ width, height, secondary }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={classNames(styles.bar, secondary && styles.secondary)}
      style={{ width, height }}
    />
  );
}

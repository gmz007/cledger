import { useId, type ReactNode } from 'react';
import { classNames } from '../classNames.js';
import { Skeleton } from '../Skeleton/Skeleton.js';
import styles from './Timeline.module.scss';

export interface TimelineItem {
  /** What happened. Can hold a link to the record. */
  title: ReactNode;
  /** The day, such as "31 Aug 2026". Shown once for the events that share it. */
  date: string;
  /** The time of day, such as "14:20". */
  time: string;
  /** Who did it: a person, a customer or a service. */
  by?: ReactNode;
  /** A second line, such as the reason or what changed. */
  detail?: ReactNode;
  /** What went wrong, in a word or two. Also turns the mark red. */
  problem?: string;
}

export interface TimelineProps {
  /** The events, newest first. */
  items?: readonly TimelineItem[];
  /** Shown when there are no events. */
  empty?: ReactNode;
  /** Shows grey bars in place of the events. */
  loading?: boolean;
  /** How many events to show bars for. */
  loadingItems?: number;
}

/** What happened, in order, with the latest event standing out. */
export function Timeline({
  items = [],
  empty = 'No activity',
  loading,
  loadingItems = 4,
}: TimelineProps) {
  const id = useId();

  if (loading) return <LoadingTimeline count={loadingItems} />;
  if (items.length === 0) return <div className={styles.empty}>{empty}</div>;

  return (
    <div className={styles.timeline}>
      {groupByDay(items).map(({ date, start, events }) => (
        <div key={start} className={styles.day}>
          <div id={`${id}-${start}`} className={styles.date}>
            {date}
          </div>
          <ol aria-labelledby={`${id}-${start}`}>
            {events.map(({ title, time, by, detail, problem }, index) => (
              <li
                key={index}
                className={classNames(
                  start + index === 0 && styles.latest,
                  start + index === 1 && styles.second,
                  Boolean(problem) && styles.problem,
                )}
              >
                <span className={styles.time}>{time}</span>
                <span className={styles.mark} />
                <div className={styles.event}>
                  <div className={styles.title}>
                    {title}
                    {problem && (
                      <>
                        {' · '}
                        <span className={styles.problemText}>{problem}</span>
                      </>
                    )}
                  </div>
                  {detail && <div className={styles.detail}>{detail}</div>}
                  {by && <div className={styles.by}>{by}</div>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

interface Day {
  date: string;
  /** The position of its first event in the whole timeline. */
  start: number;
  events: TimelineItem[];
}

function groupByDay(items: readonly TimelineItem[]) {
  const days: Day[] = [];
  items.forEach((item, index) => {
    const day = days.at(-1);
    if (day?.date === item.date) day.events.push(item);
    else days.push({ date: item.date, start: index, events: [item] });
  });
  return days;
}

const barWidths = [190, 220, 170, 200];

/** One day of grey bars, each as tall as an event with its `by`. */
function LoadingTimeline({ count }: { count: number }) {
  return (
    <div
      className={classNames(styles.timeline, styles.loading)}
      aria-busy="true"
    >
      <div className={styles.day} aria-hidden="true">
        <div className={styles.date}>
          <Skeleton secondary width={78} />
        </div>
        <ol>
          {Array.from({ length: count }, (_, index) => (
            <li key={index}>
              <span className={styles.time}>
                <Skeleton secondary width={33} />
              </span>
              <span className={styles.mark} />
              <div className={styles.event}>
                <div className={styles.title}>
                  <Skeleton width={barWidths[index % barWidths.length]} />
                </div>
                <div className={styles.by}>
                  <Skeleton secondary width={84} />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

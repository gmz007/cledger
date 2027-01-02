import type { TimelineItem } from 'cledger';
import { formatDate } from '../../shared/dates';
import { eventNames, type AuditEvent } from './events';

/** An event in words, for people who don't need the whole audit log. */
export function toTimelineItem({
  time,
  actor,
  event,
  target,
  reason,
  result,
}: AuditEvent): TimelineItem {
  return {
    title: `${eventNames[event]} · ${target}`,
    detail: reason,
    by: actor,
    date: formatDate(time),
    time: time.slice(11, 16),
    problem: result === 'Success' ? undefined : result.toLowerCase(),
  };
}

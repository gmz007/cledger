import { simulateLoad, simulateSave } from '../../shared/connection';
import type { DateRange } from 'cledger';
import { eventNames, type AuditEvent } from '../audit/events';
import { isWithin } from '../../shared/dates';
import { db, logEvent, ofAccount } from '../data';
import {
  hasText,
  toPage,
  type ListRequest,
  type Page,
} from '../../shared/lists';

export async function getEvents(accountId?: string): Promise<AuditEvent[]> {
  await simulateLoad();
  return ofAccount(db.events, accountId);
}

export interface EventFilters {
  query: string;
  area: string;
  actor: string;
  result: string;
  period: DateRange | null;
}

/** An event with its place in the log, which tells it from others at that time. */
export type NumberedEvent = AuditEvent & { number: number };

export async function searchEvents(
  request: ListRequest<EventFilters>,
): Promise<Page<NumberedEvent>> {
  await simulateLoad();
  const matching = db.events
    .map((event, index) => ({ ...event, number: db.events.length - index }))
    .filter((event) => matches(event, request.filters));
  return toPage(matching, request, {});
}

export interface EventSummary {
  events: number;
  /** Everyone who did something, by name. */
  actors: string[];
}

export async function getEventSummary(): Promise<EventSummary> {
  await simulateLoad();
  return {
    events: db.events.length,
    actors: [...new Set(db.events.map(({ actor }) => actor))].sort(),
  };
}

/** For how many months events are kept. */
export async function getAuditRetention(): Promise<number> {
  await simulateLoad();
  return db.auditRetention;
}

export async function saveAuditRetention(months: number): Promise<void> {
  await simulateSave();
  db.auditRetention = months;
  logEvent('settings.update', `Audit log kept for ${months} months`);
}

function matches(entry: AuditEvent, filters: EventFilters) {
  const { time, actor, event, target, reason = '', result } = entry;
  return (
    hasText(filters.query, [actor, event, eventNames[event], target, reason]) &&
    (filters.area === 'all' || event.startsWith(`${filters.area}.`)) &&
    (filters.actor === 'all' || filters.actor === actor) &&
    (filters.result === 'all' || filters.result === result) &&
    isWithin(time.slice(0, 10), filters.period)
  );
}

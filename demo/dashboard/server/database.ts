import type { Account } from '../accounts/accounts';
import type { AuditEvent, EventCode, EventResult } from '../audit/events';
import { today } from '../shared/dates';
import { shortName, type Member, type Preferences } from '../users/members';
import { HttpError } from '../../shared/mockServer';
import { initialAccounts } from './data/accounts';
import { initialEvents } from './data/events';
import {
  initialApiKeys,
  initialDeliveries,
  initialIntegrations,
  initialWebhooks,
} from './data/integrations';
import { initialInvoices } from './data/invoices';
import {
  initialMembers,
  initialRoleScreens,
  type MemberRecord,
} from './data/members';
import { initialSettings } from './data/settings';
import { initialAssignmentRules, initialTickets } from './data/tickets';
import { initialViews } from './data/views';

/** The number in the ID of the newest record, such as 24169 for INV-24169. */
const highestNumber = (rows: { id: string }[]) =>
  Math.max(...rows.map(({ id }) => Number(id.split('-')[1])));

const firstRecords = () => ({
  accounts: initialAccounts,
  /** How accounts were before each change, to undo it. */
  accountChanges: [] as { id: string; before: Partial<Account>[] }[],
  invoices: initialInvoices,
  lastInvoiceNumber: highestNumber(initialInvoices),
  tickets: initialTickets,
  lastTicketNumber: highestNumber(initialTickets),
  assignmentRules: initialAssignmentRules,
  members: initialMembers,
  roleScreens: initialRoleScreens,
  /** By email. Someone who never changed theirs isn't here. */
  preferences: {} as Record<string, Preferences>,
  events: initialEvents,
  apiKeys: initialApiKeys,
  integrations: initialIntegrations,
  webhooks: initialWebhooks,
  /** So that the ID of a deleted webhook isn't used again. */
  lastWebhookNumber: initialWebhooks.length,
  deliveries: initialDeliveries,
  settings: initialSettings,
  /** For how many months events are kept. */
  auditRetention: 24,
  views: initialViews,
  /** Who is signed in. */
  userEmail: initialMembers[0]!.email as string | null,
});

/**
 * All records of the example. They are kept in memory, so changes last until
 * the page is reloaded or the example is left.
 */
export const db = firstRecords();

/** Brings back the first records. */
export const resetDatabase = () => Object.assign(db, firstRecords());

/** The record that is asked for, or the answer that there is none. */
export function find<Row>(rows: Row[], isIt: (row: Row) => boolean) {
  const row = rows.find(isIt);
  if (!row) throw new HttpError(404, 'The record doesn’t exist.');
  return row;
}

/** The records of the account in `?accountId=`, or all without one. */
export function ofAccount<Row extends { accountId?: string }>(
  rows: Row[],
  query: URLSearchParams,
) {
  const accountId = query.get('accountId');
  return accountId ? rows.filter((row) => row.accountId === accountId) : rows;
}

/** Adds what the role of a member opens. */
export const withScreens = (member: MemberRecord): Member => ({
  ...member,
  screens: db.roleScreens[member.role],
});

export function currentUser() {
  const member = db.members.find(({ email }) => email === db.userEmail);
  return member ? withScreens(member) : null;
}

/** Adds what the person did to the audit log. */
export function logEvent(
  event: EventCode,
  target: string,
  details: { accountId?: string; result?: EventResult } = {},
) {
  const { accountId, result = 'Success' } = details;
  const entry: AuditEvent = {
    time: currentTime(),
    actor: shortName(currentUser() as Member),
    event,
    target,
    accountId,
    result,
    // An address from a range that is kept for examples.
    address: '203.0.113.24',
  };
  db.events = [entry, ...db.events];
}

const openedAt = Date.now();

/** The time in the example: 12:05 when it opens, and moving on from there. */
export function currentTime() {
  const time = Date.parse(`${today}T12:05:00Z`) + (Date.now() - openedAt);
  return new Date(time).toISOString().slice(0, 19);
}

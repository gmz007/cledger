import type { AuditEvent, EventCode, EventResult } from './audit/events';
import { today } from './shared/today';
import {
  shortName,
  type Member,
  type MemberRecord,
  type Preferences,
} from './users/members';
import { initialAccounts } from './accounts/sampleAccounts';
import { initialEvents } from './audit/sampleEvents';
import {
  initialApiKeys,
  initialDeliveries,
  initialIntegrations,
  initialWebhooks,
} from './integrations/sampleIntegrations';
import { initialInvoices } from './billing/sampleInvoices';
import { initialMembers, initialRoleScreens } from './users/sampleMembers';
import { initialSettings } from './settings/sampleSettings';
import {
  initialAssignmentRules,
  initialTickets,
} from './support/sampleTickets';
import { initialViews } from './views/sampleViews';

/** The number in the ID of the newest record, such as 24169 for INV-24169. */
const highestNumber = (rows: { id: string }[]) =>
  Math.max(...rows.map(({ id }) => Number(id.split('-')[1])));

const firstRecords = () => ({
  accounts: initialAccounts,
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
export function resetDatabase() {
  Object.assign(db, firstRecords());
}

/** The record that is asked for. Fails if there is none. */
export function find<Row>(rows: Row[], isIt: (row: Row) => boolean) {
  const row = rows.find(isIt);
  if (!row) throw new Error('The record doesn’t exist.');
  return row;
}

/** The records of one account, or all of them without an ID. */
export const ofAccount = <Row extends { accountId?: string }>(
  rows: Row[],
  accountId?: string,
) => (accountId ? rows.filter((row) => row.accountId === accountId) : rows);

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
  details: {
    accountId?: string;
    result?: EventResult;
    reason?: string;
    /** A customer, when it wasn't the member who is signed in. */
    actor?: string;
  } = {},
) {
  const { accountId, result = 'Success', reason, actor } = details;
  const entry: AuditEvent = {
    time: currentTime(),
    actor: actor ?? shortName(currentUser() as Member),
    event,
    target,
    reason,
    accountId,
    result,
    // Addresses from ranges that are kept for examples.
    address: actor ? '198.51.100.140' : '203.0.113.24',
  };
  db.events = [entry, ...db.events];
}

const openedAt = Date.now();

/** The time in the example: 12:05 when it opens, and moving on from there. */
export function currentTime() {
  const time = Date.parse(`${today}T12:05:00Z`) + (Date.now() - openedAt);
  return new Date(time).toISOString().slice(0, 19);
}

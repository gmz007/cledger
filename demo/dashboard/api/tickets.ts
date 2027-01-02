import { simulateLoad, simulateSave } from '../../shared/connection';
import { formatTime } from '../../shared/dates';
import {
  describeChanges,
  isBreachingSoon,
  priorities,
  type AssignmentRules,
  type NewTicket,
  type Ticket,
  type TicketChanges,
} from '../support/tickets';
import { shortName } from '../users/members';
import {
  currentTime,
  currentUser,
  db,
  find,
  logEvent,
  ofAccount,
} from '../data';
import {
  hasText,
  toPage,
  type ListRequest,
  type Orders,
  type Page,
} from '../../shared/lists';

/** Minutes to the first response, as the service agreement promises. */
const responseTimes = { Urgent: 240, High: 480, Normal: 2880, Low: 8640 };

export async function getTickets(accountId?: string): Promise<Ticket[]> {
  await simulateLoad();
  return ofAccount(db.tickets, accountId);
}

export interface TicketFilters {
  query: string;
  priority: string;
  assignee: string;
  status: string;
}

/** A ticket with the name of its account. */
export type NamedTicket = Ticket & { accountName: string };

export async function searchTickets(
  request: ListRequest<TicketFilters>,
): Promise<Page<NamedTicket>> {
  await simulateLoad();
  const { filters, ids } = request;
  const matching = db.tickets
    .map(withAccountName)
    .filter(
      (ticket) => matches(ticket, filters) && (!ids || ids.includes(ticket.id)),
    );
  return toPage(matching, request, ticketOrders);
}

/** Null when there is no such ticket. */
export async function getTicket(id: string): Promise<NamedTicket | null> {
  await simulateLoad();
  const ticket = db.tickets.find((other) => other.id === id);
  return ticket ? withAccountName(ticket) : null;
}

/** How many tickets are open, and how many of those need attention. */
export interface TicketSummary {
  open: number;
  breaching: number;
  unassigned: number;
}

export async function getTicketSummary(): Promise<TicketSummary> {
  await simulateLoad();
  const open = db.tickets.filter(({ status }) => status === 'Open');
  return {
    open: open.length,
    breaching: open.filter(isBreachingSoon).length,
    unassigned: open.filter(({ assignee }) => assignee === null).length,
  };
}

export async function addTicket(ticket: NewTicket): Promise<Ticket> {
  await simulateSave();
  return createTicket(ticket);
}

/** From the member who is signed in, or from a customer. */
export function createTicket(
  { text, ...fields }: NewTicket & { invoiceId?: string },
  customer?: string,
): Ticket {
  const ticket: Ticket = {
    ...fields,
    id: `TKT-${++db.lastTicketNumber}`,
    assignee: assigneeFor(fields),
    minutesLeft: responseTimes[fields.priority],
    updated: formatTime(currentTime()),
    status: 'Open',
    messages: [newMessage(text, customer)],
  };
  db.tickets = [ticket, ...db.tickets];
  logEvent('ticket.create', ticket.id, {
    accountId: ticket.accountId,
    actor: customer,
  });
  return ticket;
}

export async function updateTickets({
  ids,
  changes,
}: {
  ids: string[];
  changes: TicketChanges;
}): Promise<void> {
  await simulateSave();
  applyToTickets(ids, () => changes);
}

export async function replyToTicket({
  id,
  text,
}: {
  id: string;
  text: string;
}): Promise<void> {
  await simulateSave();
  const { accountId } = find(db.tickets, (ticket) => ticket.id === id);
  db.tickets = db.tickets.map((ticket) =>
    ticket.id === id
      ? { ...ticket, messages: [...ticket.messages, newMessage(text)] }
      : ticket,
  );
  logEvent('ticket.reply', id, { accountId });
}

export async function getAssignmentRules(): Promise<AssignmentRules> {
  await simulateLoad();
  return db.assignmentRules;
}

/**
 * `assignWaiting` also applies them to the open tickets that nobody has.
 * Returns how many of those now have someone.
 */
export async function saveAssignmentRules(input: {
  rules: AssignmentRules;
  assignWaiting: boolean;
}): Promise<{ assigned: number }> {
  await simulateSave();
  db.assignmentRules = input.rules;
  logEvent('settings.update', 'Assignment rules');
  return { assigned: input.assignWaiting ? assignWaitingTickets() : 0 };
}

const withAccountName = (ticket: Ticket): NamedTicket => ({
  ...ticket,
  accountName: find(db.accounts, ({ id }) => id === ticket.accountId).name,
});

const ticketOrders: Orders<Ticket> = {
  priority: (a, b) =>
    priorities.indexOf(a.priority) - priorities.indexOf(b.priority),
  minutesLeft: (a, b) => a.minutesLeft - b.minutesLeft,
};

function matches(ticket: NamedTicket, filters: TicketFilters) {
  const { id, subject, accountName, priority, assignee, status } = ticket;
  return (
    hasText(filters.query, [id, subject, accountName]) &&
    (filters.priority === 'all' || filters.priority === priority) &&
    (filters.assignee === 'all' ||
      filters.assignee === (assignee ?? 'nobody')) &&
    (filters.status === 'all' || filters.status === status)
  );
}

function assigneeFor(ticket: Pick<Ticket, 'accountId' | 'priority'>) {
  if (ticket.priority === 'Urgent' && db.assignmentRules.Urgent) {
    return db.assignmentRules.Urgent;
  }
  const { plan } = find(db.accounts, ({ id }) => id === ticket.accountId);
  return db.assignmentRules[plan];
}

/** Returns how many tickets now have someone. */
function assignWaitingTickets() {
  const waiting = db.tickets.filter(
    (ticket) =>
      ticket.status === 'Open' &&
      ticket.assignee === null &&
      assigneeFor(ticket) !== null,
  );
  applyToTickets(
    waiting.map(({ id }) => id),
    (ticket) => ({ assignee: assigneeFor(ticket)! }),
  );
  return waiting.length;
}

function applyToTickets(
  ids: string[],
  changesTo: (ticket: Ticket) => TicketChanges,
) {
  db.tickets = db.tickets.map((ticket) => {
    if (!ids.includes(ticket.id)) return ticket;
    const changes = changesTo(ticket);
    logEvent(
      changes.status === 'Closed' ? 'ticket.close' : 'ticket.update',
      `${ticket.id}, ${describeChanges(changes)}`,
      { accountId: ticket.accountId },
    );
    return { ...ticket, ...changes };
  });
}

export const newMessage = (
  text: string,
  author = shortName(currentUser()!),
) => ({
  author,
  sentAt: formatTime(currentTime()),
  text,
});

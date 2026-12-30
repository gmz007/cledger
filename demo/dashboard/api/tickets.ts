import { simulateLoad, simulateSave } from '../../shared/connection';
import { formatTime } from '../shared/dates';
import {
  describeChanges,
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
} from './database';

/** Minutes to the first response, as the service agreement promises. */
const responseTimes = { Urgent: 240, High: 480, Normal: 2880, Low: 8640 };

export async function getTickets(accountId?: string): Promise<Ticket[]> {
  await simulateLoad();
  return ofAccount(db.tickets, accountId);
}

export async function addTicket({
  text,
  ...fields
}: NewTicket): Promise<Ticket> {
  await simulateSave();
  const ticket: Ticket = {
    ...fields,
    id: `TKT-${++db.lastTicketNumber}`,
    assignee: assigneeFor(fields),
    minutesLeft: responseTimes[fields.priority],
    updated: formatTime(currentTime()),
    status: 'Open',
    messages: [newMessage(text)],
  };
  db.tickets = [ticket, ...db.tickets];
  logEvent('ticket.create', ticket.id, { accountId: ticket.accountId });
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

const newMessage = (text: string) => ({
  author: shortName(currentUser()!),
  sentAt: formatTime(currentTime()),
  text,
});

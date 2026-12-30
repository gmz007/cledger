import { route } from '../../shared/mockServer';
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

export const supportRoutes = [
  route('GET', '/tickets', ({ query }) => ofAccount(db.tickets, query)),
  route<NewTicket>('POST', '/tickets', ({ body }) => {
    const { text, ...fields } = body;
    const ticket: Ticket = {
      ...fields,
      id: `TKT-${++db.lastTicketNumber}`,
      assignee: assigneeFor(body),
      minutesLeft: responseTimes[body.priority],
      updated: formatTime(currentTime()),
      status: 'Open',
      messages: [newMessage(text)],
    };
    db.tickets = [ticket, ...db.tickets];
    logEvent('ticket.create', ticket.id, { accountId: ticket.accountId });
    return ticket;
  }),
  route<{ ids: string[]; changes: TicketChanges }>(
    'PATCH',
    '/tickets',
    ({ body: { ids, changes } }) => updateTickets(ids, () => changes),
  ),
  route<{ text: string }>('POST', '/tickets/:id/messages', ({ id, body }) => {
    const { accountId } = find(db.tickets, (ticket) => ticket.id === id);
    db.tickets = db.tickets.map((ticket) =>
      ticket.id === id
        ? { ...ticket, messages: [...ticket.messages, newMessage(body.text)] }
        : ticket,
    );
    logEvent('ticket.reply', id, { accountId });
  }),

  route('GET', '/assignment-rules', () => db.assignmentRules),
  route<{ rules: AssignmentRules; assignWaiting: boolean }>(
    'PUT',
    '/assignment-rules',
    ({ body: { rules, assignWaiting } }) => {
      db.assignmentRules = rules;
      logEvent('settings.update', 'Assignment rules');
      return { assigned: assignWaiting ? assignWaitingTickets() : 0 };
    },
  ),
];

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
  updateTickets(
    waiting.map(({ id }) => id),
    (ticket) => ({ assignee: assigneeFor(ticket)! }),
  );
  return waiting.length;
}

function updateTickets(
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

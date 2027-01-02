import type { Plan } from '../accounts/accounts';
import { formatDate } from '../../shared/dates';
import { today } from '../shared/today';
import { toOptions } from '../../shared/toOptions';

export type Priority = 'Urgent' | 'High' | 'Normal' | 'Low';
export type TicketStatus = 'Open' | 'Snoozed' | 'Closed';

export interface Message {
  author: string;
  sentAt: string;
  text: string;
}

export interface Ticket {
  id: string;
  subject: string;
  accountId: string;
  priority: Priority;
  assignee: string | null;
  /** Time left to answer, as the service agreement promises. */
  minutesLeft: number;
  updated: string;
  status: TicketStatus;
  /** The invoice that the customer asked about on its page. */
  invoiceId?: string;
  messages: Message[];
}

/** From most to least important. */
export const priorities: Priority[] = ['Urgent', 'High', 'Normal', 'Low'];

export const priorityOptions = toOptions(priorities);

export const isBreachingSoon = (ticket: Ticket) => ticket.minutesLeft < 120;

/** Turns 1680 minutes into 1d 4h, and 42 minutes into 0h 42m. */
export function formatTimeLeft(minutes: number) {
  const hours = Math.floor(minutes / 60);
  return hours < 24
    ? `${hours}h ${String(minutes % 60).padStart(2, '0')}m`
    : `${Math.floor(hours / 24)}d ${hours % 24}h`;
}

/**
 * Turns 31 Aug 2026 · 11:47 into 11:47 when that is today, and otherwise into
 * 31 Aug. Leaves the year on for another year.
 */
export function shortenTime(time: string) {
  const [day = '', hour] = time.split(' · ');
  const thisYear = ` ${today.slice(0, 4)}`;
  return day === formatDate(today) ? hour : day.replace(thisYear, '');
}

/** What a person can change about a ticket. */
export type TicketChanges = Partial<
  Pick<Ticket, 'assignee' | 'priority' | 'status'>
>;

/** What was done to tickets, to follow their number or ID. */
export function describeChanges({ assignee, priority, status }: TicketChanges) {
  if (assignee) return `assigned to ${assignee}`;
  if (priority) return `set to ${priority.toLowerCase()} priority`;
  return status === 'Open' ? 'reopened' : status!.toLowerCase();
}

/** What a person fills in to add a ticket. The rest is filled in for them. */
export type NewTicket = Pick<Ticket, 'accountId' | 'subject' | 'priority'> & {
  text: string;
};

/** Who gets a new ticket: an urgent one, or else one of an account by plan. */
export type AssignmentRules = Record<'Urgent' | Plan, string | null>;

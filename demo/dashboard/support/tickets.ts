import { toOptions } from '../shared/toOptions';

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

/** What a person can change about a ticket. */
export type TicketChanges = Partial<
  Pick<Ticket, 'assignee' | 'priority' | 'status'>
>;

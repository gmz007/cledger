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
  account: string;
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

export const priorityOptions = priorities.map((priority) => ({
  value: priority,
  label: priority,
}));

export const isBreachingSoon = (ticket: Ticket) => ticket.minutesLeft < 120;

/** Turns 1680 minutes into 1d 4h, and 42 minutes into 0h 42m. */
export function formatTimeLeft(minutes: number) {
  const hours = Math.floor(minutes / 60);
  return hours < 24
    ? `${hours}h ${String(minutes % 60).padStart(2, '0')}m`
    : `${Math.floor(hours / 24)}d ${hours % 24}h`;
}

export const initialTickets: Ticket[] = [
  {
    id: 'TKT-20871',
    subject: 'SAML assertion rejected after IdP certificate rotation',
    account: 'Halliwell Freight',
    priority: 'Urgent',
    assignee: 'D. Fournier',
    minutesLeft: 42,
    updated: '31 Aug · 11:47',
    status: 'Open',
    messages: [
      {
        author: 'Halliwell Freight',
        sentAt: '31 Aug · 11:47',
        text: "About 40 people on the finance team can’t use single sign-on. The identity provider's certificate was rotated on 28 Aug, and the signature check has failed since. They are using passwords for now.",
      },
    ],
  },
  {
    id: 'TKT-20829',
    subject: 'API key rotation locks out integration',
    account: 'Vandermere Retail',
    priority: 'Urgent',
    assignee: 'A. Whitfield',
    minutesLeft: 75,
    updated: '31 Aug · 11:20',
    status: 'Open',
    messages: [
      {
        author: 'Vandermere Retail',
        sentAt: '31 Aug · 11:20',
        text: 'Their stock sync stopped as soon as the old key was revoked. The new key returns 401 for the first few minutes.',
      },
    ],
  },
  {
    id: 'TKT-20869',
    subject: 'Usage export truncated at 10,000 rows',
    account: 'Westbrook Energy',
    priority: 'High',
    assignee: 'M. Coyle',
    minutesLeft: 190,
    updated: '31 Aug · 10:58',
    status: 'Open',
    messages: [
      {
        author: 'Westbrook Energy',
        sentAt: '31 Aug · 10:58',
        text: 'The export of August usage ends at row 10,000 without a message. They need all 24,300 rows for an audit.',
      },
    ],
  },
  {
    id: 'TKT-20858',
    subject: 'SCIM deprovisioning leaves orphaned sessions',
    account: 'Ardent Health Systems',
    priority: 'High',
    assignee: null,
    minutesLeft: 382,
    updated: '31 Aug · 09:31',
    status: 'Open',
    messages: [
      {
        author: 'Ardent Health Systems',
        sentAt: '31 Aug · 09:31',
        text: 'People removed in their directory stay signed in until the session times out.',
      },
    ],
  },
  {
    id: 'TKT-20833',
    subject: 'Seat count mismatch after bulk import',
    account: 'Brightwater Utilities',
    priority: 'High',
    assignee: 'R. Adeyemi',
    minutesLeft: 485,
    updated: '31 Aug · 08:40',
    status: 'Open',
    messages: [
      {
        author: 'Brightwater Utilities',
        sentAt: '31 Aug · 08:40',
        text: 'The import added 276 people, but the billing page shows 291 seats.',
      },
    ],
  },
  {
    id: 'TKT-20864',
    subject: 'Invoice PDF missing tax breakdown',
    account: 'Calder & Voss',
    priority: 'Normal',
    assignee: 'S. Nakamura',
    minutesLeft: 1680,
    updated: '30 Aug · 17:05',
    status: 'Open',
    messages: [
      {
        author: 'Calder & Voss',
        sentAt: '30 Aug · 17:05',
        text: 'The total is right, but their finance team needs the tax on a line of its own.',
      },
    ],
  },
  {
    id: 'TKT-20847',
    subject: 'Webhook retries exhausted on 429',
    account: 'Northgate Logistics',
    priority: 'Normal',
    assignee: null,
    minutesLeft: 1980,
    updated: '30 Aug · 15:22',
    status: 'Open',
    messages: [
      {
        author: 'Northgate Logistics',
        sentAt: '30 Aug · 15:22',
        text: 'Their endpoint limits requests during the nightly sync, and five retries are used up within a minute.',
      },
    ],
  },
  {
    id: 'TKT-20851',
    subject: 'Cannot assign custom role to service account',
    account: 'Perrin Materials',
    priority: 'Normal',
    assignee: 'L. Braithwaite',
    minutesLeft: 2940,
    updated: '30 Aug · 13:48',
    status: 'Open',
    messages: [
      {
        author: 'Perrin Materials',
        sentAt: '30 Aug · 13:48',
        text: 'The role list is empty for service accounts, though it works for people.',
      },
    ],
  },
  {
    id: 'TKT-20815',
    subject: 'Date format ignores workspace language',
    account: 'Pemberton Trust',
    priority: 'Normal',
    assignee: 'D. Fournier',
    minutesLeft: 3300,
    updated: '29 Aug · 16:10',
    status: 'Snoozed',
    messages: [
      {
        author: 'Pemberton Trust',
        sentAt: '29 Aug · 16:10',
        text: 'Reports use month first, even with the language set to English (UK).',
      },
    ],
  },
  {
    id: 'TKT-20812',
    subject: 'Slack alerts arrive twice',
    account: 'Kestrel Utilities',
    priority: 'Normal',
    assignee: 'M. Coyle',
    minutesLeft: 3480,
    updated: '29 Aug · 14:36',
    status: 'Open',
    messages: [
      {
        author: 'Kestrel Utilities',
        sentAt: '29 Aug · 14:36',
        text: 'Every alert is posted twice since they reconnected the workspace.',
      },
    ],
  },
  {
    id: 'TKT-20840',
    subject: 'Audit log filter ignores date range',
    account: 'Suttonfield Group',
    priority: 'Low',
    assignee: 'A. Whitfield',
    minutesLeft: 5880,
    updated: '29 Aug · 11:02',
    status: 'Open',
    messages: [
      {
        author: 'Suttonfield Group',
        sentAt: '29 Aug · 11:02',
        text: 'Choosing a range changes the address of the page, but not the events in it.',
      },
    ],
  },
  {
    id: 'TKT-20821',
    subject: 'Region change not reflected on invoices',
    account: 'Halliwell Freight',
    priority: 'Low',
    assignee: 'S. Nakamura',
    minutesLeft: 7200,
    updated: '28 Aug · 16:44',
    status: 'Open',
    messages: [
      {
        author: 'Halliwell Freight',
        sentAt: '28 Aug · 16:44',
        text: 'They moved to the EU region in July, and invoices still show the US address.',
      },
    ],
  },
  {
    id: 'TKT-20803',
    subject: 'Add a second billing contact',
    account: 'Ferrisburg County',
    priority: 'Low',
    assignee: null,
    minutesLeft: 7920,
    updated: '28 Aug · 10:15',
    status: 'Open',
    messages: [
      {
        author: 'Ferrisburg County',
        sentAt: '28 Aug · 10:15',
        text: 'Invoices should also go to their procurement office.',
      },
    ],
  },
  {
    id: 'TKT-20790',
    subject: 'Password reset email delayed',
    account: 'Waypoint Insurance',
    priority: 'Low',
    assignee: 'R. Adeyemi',
    minutesLeft: 8580,
    updated: '27 Aug · 15:30',
    status: 'Closed',
    messages: [
      {
        author: 'Waypoint Insurance',
        sentAt: '27 Aug · 15:30',
        text: 'Reset emails took up to 20 minutes on 27 Aug. The mail provider has fixed the delay.',
      },
    ],
  },
];

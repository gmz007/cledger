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

export const initialTickets: Ticket[] = [
  {
    id: 'TKT-20871',
    subject: 'SAML assertion rejected after IdP certificate rotation',
    accountId: 'ACC-4471',
    priority: 'Urgent',
    assignee: 'D. Fournier',
    minutesLeft: 42,
    updated: '31 Aug 2026 · 11:47',
    status: 'Open',
    messages: [
      {
        author: 'Owen Hartley',
        sentAt: '31 Aug 2026 · 11:47',
        text: 'About 40 people in our finance team can’t use single sign-on. We changed the certificate of our identity provider on Friday, and the signature check has failed since. Our contract is up on 12 September, and this is not helping.',
      },
    ],
  },
  {
    id: 'TKT-20876',
    subject: 'API key rotation locks out stock sync',
    accountId: 'ACC-3102',
    priority: 'Urgent',
    assignee: 'M. Tan',
    minutesLeft: 75,
    updated: '31 Aug 2026 · 11:20',
    status: 'Open',
    messages: [
      {
        author: 'Saskia Vandermere',
        sentAt: '31 Aug 2026 · 11:20',
        text: 'Our stock sync stopped as soon as we revoked the old key. The new key returns 401 for the first few minutes.',
      },
    ],
  },
  {
    id: 'TKT-20869',
    subject: 'Usage export truncated at 10,000 rows',
    accountId: 'ACC-3241',
    priority: 'High',
    assignee: 'K. Mensah',
    minutesLeft: 190,
    updated: '31 Aug 2026 · 10:58',
    status: 'Open',
    messages: [
      {
        author: 'Joanne Whitlock',
        sentAt: '31 Aug 2026 · 10:58',
        text: 'The export of our August leak tests ends at row 10,000 without a message. We need all 24,300 rows for the regulator.',
      },
    ],
  },
  {
    id: 'TKT-20873',
    subject: 'Import 620 people from a spreadsheet',
    accountId: 'ACC-4690',
    priority: 'High',
    assignee: 'P. Raman',
    minutesLeft: 325,
    updated: '31 Aug 2026 · 10:12',
    status: 'Open',
    messages: [
      {
        author: 'Della Marsh',
        sentAt: '31 Aug 2026 · 10:12',
        text: 'We signed on Friday and want the crane crews in first. Can you import the attached list, with one group for each terminal?',
      },
    ],
  },
  {
    id: 'TKT-20858',
    subject: 'SCIM deprovisioning leaves orphaned sessions',
    accountId: 'ACC-3877',
    priority: 'High',
    assignee: null,
    minutesLeft: 382,
    updated: '31 Aug 2026 · 09:31',
    status: 'Open',
    messages: [
      {
        author: 'Dr. Nadia Rahman',
        sentAt: '31 Aug 2026 · 09:31',
        text: 'Nurses who leave are removed from our directory, but their phones stay signed in until the session times out. We need this closed before we renew.',
      },
    ],
  },
  {
    id: 'TKT-20833',
    subject: 'Seat count mismatch after bulk import',
    accountId: 'ACC-3139',
    priority: 'High',
    assignee: 'R. Adeyemi',
    minutesLeft: 485,
    updated: '31 Aug 2026 · 08:40',
    status: 'Open',
    messages: [
      {
        author: 'Colin MacRae',
        sentAt: '31 Aug 2026 · 08:40',
        text: 'Thank you for crediting the July invoice, which charged us for 291 seats. We only added 276 people. Where do the other 15 come from, and when do we get the right invoice?',
      },
    ],
  },
  {
    id: 'TKT-20867',
    subject: 'Card declined, please reactivate our account',
    accountId: 'ACC-3402',
    priority: 'High',
    assignee: 'D. Fournier',
    minutesLeft: 540,
    updated: '31 Aug 2026 · 08:31',
    status: 'Open',
    messages: [
      {
        author: 'Paul Renner',
        sentAt: '31 Aug 2026 · 08:31',
        text: 'Our card expired in March and nobody told me. The assessors can’t upload photos this morning. Where can I enter the new one?',
      },
    ],
  },
  {
    id: 'TKT-20864',
    subject: 'Invoice PDF missing tax breakdown',
    accountId: 'ACC-3217',
    priority: 'Normal',
    assignee: 'P. Lindqvist',
    minutesLeft: 1680,
    updated: '30 Aug 2026 · 17:05',
    status: 'Open',
    messages: [
      {
        author: 'Bram Voss',
        sentAt: '30 Aug 2026 · 17:05',
        text: 'The total is right, but our accountant can’t pay the June invoice until the tax is on a line of its own.',
      },
    ],
  },
  {
    id: 'TKT-20847',
    subject: 'Webhook retries exhausted on 429',
    accountId: 'ACC-4644',
    priority: 'Normal',
    assignee: null,
    minutesLeft: 1980,
    updated: '30 Aug 2026 · 15:22',
    status: 'Open',
    messages: [
      {
        author: 'Marcus Bell',
        sentAt: '30 Aug 2026 · 15:22',
        text: 'Our endpoint limits requests during the nightly sync, and your five retries are used up within a minute.',
      },
    ],
  },
  {
    id: 'TKT-20851',
    subject: 'Cannot assign custom role to service account',
    accountId: 'ACC-4671',
    priority: 'Normal',
    assignee: 'L. Braithwaite',
    minutesLeft: 2940,
    updated: '30 Aug 2026 · 13:48',
    status: 'Open',
    messages: [
      {
        author: 'Luc Tessier',
        sentAt: '30 Aug 2026 · 13:48',
        text: 'The role list is empty for our laboratory’s service account. It works for people.',
      },
    ],
  },
  {
    id: 'TKT-20860',
    subject: 'More sensors, higher quota',
    accountId: 'ACC-3298',
    priority: 'Normal',
    assignee: 'P. Lindqvist',
    minutesLeft: 3120,
    updated: '30 Aug 2026 · 14:03',
    status: 'Open',
    messages: [
      {
        author: 'Anneke Frei',
        sentAt: '30 Aug 2026 · 10:26',
        text: 'We added sensors to 18 more cold rooms this month. Will we be charged for the extra calls, or should we add seats?',
      },
      {
        author: 'P. Lindqvist',
        sentAt: '30 Aug 2026 · 14:03',
        text: 'You are over the quota by about 1.6 million calls, which comes to $624 for August. I’ll send you both options tomorrow.',
      },
    ],
  },
  {
    id: 'TKT-20815',
    subject: 'Date format ignores workspace language',
    accountId: 'ACC-3164',
    priority: 'Normal',
    assignee: 'D. Fournier',
    minutesLeft: 3300,
    updated: '29 Aug 2026 · 16:10',
    status: 'Snoozed',
    messages: [
      {
        author: 'Anita Desai',
        sentAt: '29 Aug 2026 · 16:10',
        text: 'Our cleaning reports put the month first, even with the language set to English (UK).',
      },
    ],
  },
  {
    id: 'TKT-20812',
    subject: 'Slack alerts arrive twice',
    accountId: 'ACC-3266',
    priority: 'Normal',
    assignee: 'M. Tan',
    minutesLeft: 3480,
    updated: '29 Aug 2026 · 14:36',
    status: 'Open',
    messages: [
      {
        author: 'Rhys Morgan',
        sentAt: '29 Aug 2026 · 14:36',
        text: 'Every storm alert has been posted twice since we reconnected Slack.',
      },
    ],
  },
  {
    id: 'TKT-20838',
    subject: 'Photos upload slowly from the turbine boats',
    accountId: 'ACC-4538',
    priority: 'Normal',
    assignee: 'H. Dvorak',
    minutesLeft: 4200,
    updated: '29 Aug 2026 · 09:50',
    status: 'Open',
    messages: [
      {
        author: 'Katrin Vogt',
        sentAt: '29 Aug 2026 · 09:50',
        text: 'The crews come back with 600 photos each, and the upload is still running when they leave again.',
      },
    ],
  },
  {
    id: 'TKT-20840',
    subject: 'Audit log filter ignores date range',
    accountId: 'ACC-3940',
    priority: 'Low',
    assignee: 'A. Whitfield',
    minutesLeft: 5880,
    updated: '29 Aug 2026 · 11:02',
    status: 'Open',
    messages: [
      {
        author: 'Edmund Shaw',
        sentAt: '29 Aug 2026 · 11:02',
        text: 'Choosing a range changes the address of the page, but not the events in it.',
      },
    ],
  },
  {
    id: 'TKT-20821',
    subject: 'Region change not reflected on invoices',
    accountId: 'ACC-4471',
    priority: 'Low',
    assignee: 'S. Nakamura',
    minutesLeft: 7200,
    updated: '28 Aug 2026 · 16:44',
    status: 'Open',
    messages: [
      {
        author: 'Owen Hartley',
        sentAt: '28 Aug 2026 · 16:44',
        text: 'We moved our data to the EU region in July, and your invoices still show the US address.',
      },
    ],
  },
  {
    id: 'TKT-20803',
    subject: 'Add a second billing contact',
    accountId: 'ACC-3344',
    priority: 'Low',
    assignee: null,
    minutesLeft: 7920,
    updated: '28 Aug 2026 · 10:15',
    status: 'Open',
    messages: [
      {
        author: 'Walt Dempsey',
        sentAt: '28 Aug 2026 · 10:15',
        text: 'Please send the invoices to our procurement office as well.',
      },
    ],
  },
  {
    id: 'TKT-20799',
    subject: 'Checklist in Japanese prints with gaps',
    accountId: 'ACC-4502',
    priority: 'Low',
    assignee: 'H. Dvorak',
    minutesLeft: 8100,
    updated: '28 Aug 2026 · 02:18',
    status: 'Snoozed',
    messages: [
      {
        author: 'Haruki Ono',
        sentAt: '28 Aug 2026 · 02:18',
        text: 'The printed checklist leaves out some characters. On the phone it looks right.',
      },
    ],
  },
  {
    id: 'TKT-20790',
    subject: 'Password reset email delayed',
    accountId: 'ACC-3402',
    priority: 'Low',
    assignee: 'R. Adeyemi',
    minutesLeft: 8580,
    updated: '27 Aug 2026 · 17:12',
    status: 'Closed',
    messages: [
      {
        author: 'Paul Renner',
        sentAt: '27 Aug 2026 · 15:30',
        text: 'Resetting a password takes up to 20 minutes today.',
      },
      {
        author: 'R. Adeyemi',
        sentAt: '27 Aug 2026 · 17:12',
        text: 'Our mail provider had a delay, and has fixed it.',
      },
    ],
  },
  {
    id: 'TKT-20781',
    subject: 'Can Nora’s grandson have a login?',
    accountId: 'ACC-1001',
    priority: 'Low',
    assignee: 'A. Whitfield',
    minutesLeft: 8580,
    updated: '27 Aug 2026 · 09:20',
    status: 'Closed',
    messages: [
      {
        author: 'Nora Millbrook',
        sentAt: '27 Aug 2026 · 09:04',
        text: 'He does the evening round in the cold store now. Is that another seat?',
      },
      {
        author: 'A. Whitfield',
        sentAt: '27 Aug 2026 · 09:20',
        text: 'You have two seats to spare, so just invite him. Tell him the door sensor still sticks.',
      },
    ],
  },
];

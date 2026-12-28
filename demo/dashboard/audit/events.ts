import { initialInvoices } from '../billing/invoices';

/** Everything that is recorded, with its name in words. */
export const eventNames = {
  'account.create': 'Account added',
  'account.update': 'Account updated',
  'account.change_plan': 'Plan changed',
  'account.renew': 'Contract renewed',
  'account.suspend': 'Account suspended',
  'account.reactivate': 'Account reactivated',
  'account.restore': 'Change undone',
  'account.delete': 'Account deleted',
  'invoice.issue': 'Invoice issued',
  'invoice.pay': 'Payment recorded',
  'invoice.remind': 'Reminder sent',
  'invoice.credit': 'Invoice credited',
  'payment.retry': 'Card charged again',
  'usage.over_quota': 'Quota exceeded',
  'ticket.update': 'Ticket updated',
  'ticket.reply': 'Ticket answered',
  'ticket.close': 'Ticket closed',
  'member.invite': 'Member invited',
  'member.change_role': 'Role changed',
  'member.suspend': 'Member suspended',
  'member.reactivate': 'Member reactivated',
  'access.request': 'Access requested',
  'apikey.revoke': 'API key revoked',
  'settings.update': 'Settings changed',
  'auth.sign_in': 'Signed in',
  'auth.sign_out': 'Signed out',
};

export type EventCode = keyof typeof eventNames;
export type EventResult = 'Success' | 'Failed' | 'Denied';

export interface AuditEvent {
  /** In UTC, such as 2026-08-31T09:02:41. */
  time: string;
  /** A person or a service. */
  actor: string;
  event: EventCode;
  target: string;
  accountId?: string;
  result: EventResult;
  /** The IP address it came from. */
  address: string;
}

const firstDay = '2026-08-24';

const invoiceEvents: AuditEvent[] = initialInvoices
  .filter(({ issued }) => issued >= firstDay)
  .map(({ id, accountId, issued }) => ({
    time: `${issued}T05:00:06`,
    actor: 'Billing sync',
    event: 'invoice.issue',
    target: id,
    accountId,
    result: 'Success',
    address: '10.42.7.19',
  }));

const otherEvents: AuditEvent[] = [
  {
    time: '2026-08-31T11:52:10',
    actor: 'D. Fournier',
    event: 'auth.sign_in',
    target: 'Dashboard',
    result: 'Success',
    address: '198.51.100.19',
  },
  {
    time: '2026-08-31T11:20:44',
    actor: 'Vandermere Retail',
    event: 'apikey.revoke',
    target: 'Stock sync key',
    accountId: 'ACC-3102',
    result: 'Success',
    address: '192.0.2.61',
  },
  {
    time: '2026-08-31T10:41:17',
    actor: 'P. Lindqvist',
    event: 'invoice.remind',
    target: 'INV-24145, Calder & Voss',
    accountId: 'ACC-3217',
    result: 'Success',
    address: '198.51.100.23',
  },
  {
    time: '2026-08-31T10:15:08',
    actor: 'P. Raman',
    event: 'account.update',
    target: 'Ridgeway Ports',
    accountId: 'ACC-4690',
    result: 'Success',
    address: '198.51.100.72',
  },
  {
    time: '2026-08-31T09:02:41',
    actor: 'A. Whitfield',
    event: 'settings.update',
    target: 'Session timeout',
    result: 'Success',
    address: '203.0.113.24',
  },
  {
    time: '2026-08-31T08:12:03',
    actor: 'S. Nakamura',
    event: 'account.suspend',
    target: 'Waypoint Insurance',
    accountId: 'ACC-3402',
    result: 'Success',
    address: '198.51.100.44',
  },
  {
    time: '2026-08-31T07:58:44',
    actor: 'Unknown',
    event: 'auth.sign_in',
    target: 'd.fournier@meridian.example',
    result: 'Denied',
    address: '192.0.2.180',
  },
  {
    time: '2026-08-31T06:00:12',
    actor: 'Billing sync',
    event: 'payment.retry',
    target: 'INV-24141, Waypoint Insurance',
    accountId: 'ACC-3402',
    result: 'Failed',
    address: '10.42.7.19',
  },
  {
    time: '2026-08-31T02:00:09',
    actor: 'Usage rollup',
    event: 'usage.over_quota',
    target: 'Linden Pharmaceuticals',
    accountId: 'ACC-3298',
    result: 'Success',
    address: '10.42.7.12',
  },
  {
    time: '2026-08-30T18:02:15',
    actor: 'A. Whitfield',
    event: 'member.invite',
    target: 'R. Sandoval',
    result: 'Success',
    address: '203.0.113.24',
  },
  {
    time: '2026-08-30T14:07:30',
    actor: 'P. Lindqvist',
    event: 'ticket.reply',
    target: 'TKT-20860',
    accountId: 'ACC-3298',
    result: 'Success',
    address: '198.51.100.23',
  },
  {
    time: '2026-08-30T06:00:11',
    actor: 'Billing sync',
    event: 'payment.retry',
    target: 'INV-24141, Waypoint Insurance',
    accountId: 'ACC-3402',
    result: 'Failed',
    address: '10.42.7.19',
  },
  {
    time: '2026-08-30T02:00:08',
    actor: 'Usage rollup',
    event: 'usage.over_quota',
    target: 'Vandermere Retail',
    accountId: 'ACC-3102',
    result: 'Success',
    address: '10.42.7.12',
  },
  {
    time: '2026-08-29T17:39:51',
    actor: 'R. Adeyemi',
    event: 'apikey.revoke',
    target: 'Reporting bot',
    result: 'Success',
    address: '203.0.113.40',
  },
  {
    time: '2026-08-29T11:41:16',
    actor: 'R. Adeyemi',
    event: 'auth.sign_in',
    target: 'Dashboard',
    result: 'Success',
    address: '203.0.113.40',
  },
  {
    time: '2026-08-28T16:55:04',
    actor: 'P. Raman',
    event: 'account.create',
    target: 'Ridgeway Ports',
    accountId: 'ACC-4690',
    result: 'Success',
    address: '198.51.100.72',
  },
  {
    time: '2026-08-28T15:31:20',
    actor: 'J. Okafor',
    event: 'invoice.pay',
    target: 'INV-24160, Hissverk Lifts',
    accountId: 'ACC-4551',
    result: 'Success',
    address: '203.0.113.52',
  },
  {
    time: '2026-08-28T14:20:37',
    actor: 'L. Braithwaite',
    event: 'account.update',
    target: 'Halliwell Freight',
    accountId: 'ACC-4471',
    result: 'Success',
    address: '203.0.113.31',
  },
  {
    time: '2026-08-28T09:12:55',
    actor: 'N. Aaberg',
    event: 'auth.sign_in',
    target: 'Dashboard',
    result: 'Success',
    address: '203.0.113.45',
  },
  {
    time: '2026-08-27T17:12:03',
    actor: 'R. Adeyemi',
    event: 'ticket.close',
    target: 'TKT-20790',
    accountId: 'ACC-3402',
    result: 'Success',
    address: '203.0.113.40',
  },
  {
    time: '2026-08-27T09:21:33',
    actor: 'A. Whitfield',
    event: 'ticket.close',
    target: 'TKT-20781',
    accountId: 'ACC-1001',
    result: 'Success',
    address: '203.0.113.24',
  },
  {
    time: '2026-08-26T15:44:02',
    actor: 'J. Okafor',
    event: 'invoice.credit',
    target: 'INV-24156, Brightwater Utilities',
    accountId: 'ACC-3139',
    result: 'Success',
    address: '203.0.113.52',
  },
  {
    time: '2026-08-26T13:05:49',
    actor: 'D. Fournier',
    event: 'account.update',
    target: 'Ardent Health Systems',
    accountId: 'ACC-3877',
    result: 'Success',
    address: '198.51.100.19',
  },
  {
    time: '2026-08-25T06:00:14',
    actor: 'Billing sync',
    event: 'payment.retry',
    target: 'INV-24135, Tidewell Hospitality',
    accountId: 'ACC-3077',
    result: 'Failed',
    address: '10.42.7.19',
  },
  {
    time: '2026-08-25T16:08:26',
    actor: 'M. Coyle',
    event: 'account.suspend',
    target: 'Tidewell Hospitality',
    accountId: 'ACC-3077',
    result: 'Success',
    address: '203.0.113.50',
  },
  {
    time: '2026-08-25T10:30:00',
    actor: 'M. Coyle',
    event: 'invoice.remind',
    target: 'INV-24130, Suttonfield Group',
    accountId: 'ACC-3164',
    result: 'Success',
    address: '203.0.113.50',
  },
  {
    time: '2026-08-24T15:22:48',
    actor: 'A. Whitfield',
    event: 'member.change_role',
    target: 'P. Raman, Support',
    result: 'Success',
    address: '203.0.113.24',
  },
  {
    time: '2026-08-24T09:48:19',
    actor: 'T. Ruiz',
    event: 'auth.sign_in',
    target: 'Dashboard',
    result: 'Denied',
    address: '192.0.2.77',
  },
];

/** The newest first. */
export const initialEvents = [...otherEvents, ...invoiceEvents].sort((a, b) =>
  b.time.localeCompare(a.time),
);

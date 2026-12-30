import type { ApiKey } from '../../integrations/apiKeys';
import type { Integration } from '../../integrations/integrations';
import type { Delivery, RateLimit, Webhook } from '../../integrations/webhooks';

export const initialApiKeys: ApiKey[] = [
  {
    prefix: 'mrd_4f1a',
    name: 'Billing sync',
    scopes: ['accounts:read', 'invoices:write'],
    createdBy: 'A. Whitfield',
    created: '2026-03-14',
    lastUsed: '2 min ago',
    expires: '2027-03-14',
  },
  {
    prefix: 'mrd_9c02',
    name: 'Data warehouse export',
    scopes: ['accounts:read', 'usage:read'],
    createdBy: 'R. Adeyemi',
    created: '2026-02-02',
    lastUsed: '6 h ago',
    expires: null,
  },
  {
    prefix: 'mrd_e77b',
    name: 'Support widget',
    scopes: ['tickets:write'],
    createdBy: 'R. Adeyemi',
    created: '2026-01-28',
    lastUsed: '18 h ago',
    expires: '2027-01-28',
  },
  {
    prefix: 'mrd_1d58',
    name: 'Staging tests',
    scopes: ['accounts:read'],
    createdBy: 'A. Whitfield',
    created: '2025-09-11',
    lastUsed: '02 Jun 2026',
    expires: '2026-09-11',
  },
  {
    prefix: 'mrd_70cd',
    name: 'Reporting bot',
    scopes: ['audit:read'],
    createdBy: 'M. Coyle',
    created: '2025-08-11',
    lastUsed: '18 Aug 2026',
    expires: null,
    revoked: '2026-08-29',
  },
];

export const initialIntegrations: Integration[] = [
  {
    id: 'okta',
    name: 'Okta',
    purpose: 'Single sign-on and the member directory',
    status: 'Connected',
    address: 'meridian.okta.example',
    syncEvery: '15-minutes',
    lastSync: '4 min ago',
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    purpose: 'Accounts and renewals',
    status: 'Connected',
    address: 'meridian.salesforce.example',
    syncEvery: 'hour',
    lastSync: '22 min ago',
  },
  {
    id: 'slack',
    name: 'Slack',
    purpose: 'Alerts for the operations team',
    status: 'Connected',
    address: 'meridian.slack.example',
    syncEvery: '15-minutes',
    lastSync: '9 min ago',
  },
  {
    id: 'netsuite',
    name: 'NetSuite',
    purpose: 'Invoices and payments',
    status: 'Sign-in expired',
    address: 'meridian.netsuite.example',
    syncEvery: 'day',
    lastSync: '29 Aug 2026',
  },
  {
    id: 'pagerduty',
    name: 'PagerDuty',
    purpose: 'Calls someone before an SLA is breached',
    status: 'Not connected',
    address: '',
    syncEvery: '15-minutes',
    lastSync: null,
  },
  {
    id: 'servicenow',
    name: 'ServiceNow',
    purpose: 'Tickets, in both directions',
    status: 'Not connected',
    address: '',
    syncEvery: '15-minutes',
    lastSync: null,
  },
];

export const initialWebhooks: Omit<Webhook, 'failed'>[] = [
  {
    id: 'WH-2',
    url: 'https://hooks.meridian.example/v2',
    events: [
      'account.create',
      'account.suspend',
      'invoice.issue',
      'invoice.pay',
      'usage.over_quota',
      'ticket.update',
    ],
    sent: 512,
  },
  {
    id: 'WH-1',
    url: 'https://warehouse.meridian.example/events',
    events: ['account.change_plan', 'invoice.pay'],
    sent: 24,
  },
];

/** The latest ones, with every one that failed in the last 24 hours. */
export const initialDeliveries: Delivery[] = [
  {
    id: 'DLV-9012',
    webhookId: 'WH-2',
    time: '2026-08-31T11:47:03',
    event: 'ticket.update',
    status: 200,
  },
  {
    id: 'DLV-9011',
    webhookId: 'WH-2',
    time: '2026-08-31T10:12:09',
    event: 'ticket.update',
    status: 200,
  },
  {
    id: 'DLV-9010',
    webhookId: 'WH-2',
    time: '2026-08-31T08:12:04',
    event: 'account.suspend',
    status: 503,
  },
  {
    id: 'DLV-9009',
    webhookId: 'WH-2',
    time: '2026-08-31T08:11:52',
    event: 'ticket.update',
    status: 503,
  },
  {
    id: 'DLV-9008',
    webhookId: 'WH-1',
    time: '2026-08-31T06:30:18',
    event: 'invoice.pay',
    status: 200,
  },
  {
    id: 'DLV-9007',
    webhookId: 'WH-2',
    time: '2026-08-31T06:30:18',
    event: 'invoice.pay',
    status: 200,
  },
  {
    id: 'DLV-9006',
    webhookId: 'WH-2',
    time: '2026-08-31T02:00:11',
    event: 'usage.over_quota',
    status: 429,
  },
  {
    id: 'DLV-9005',
    webhookId: 'WH-2',
    time: '2026-08-30T17:05:26',
    event: 'ticket.update',
    status: 200,
  },
];

export const rateLimit: RateLimit = {
  requests: 2_410_000,
  limit: 5_000_000,
  burst: 200,
  resets: '2026-09-01',
};

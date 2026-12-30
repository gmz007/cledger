import type { ApiKey, Settings } from '../../settings/settings';

export const initialSettings: Settings = {
  workspaceName: 'Meridian Operations',
  region: 'eu-west',
  fiscalYearStart: 'february',
  currency: 'usd',
  singleSignOn: true,
  twoFactor: true,
  personalTokens: false,
  sessionTimeout: '8',
  renewalAlerts: '30-14-7',
  alertRecipient: 'ops-leads@meridian.example',
  weeklyDigest: 'monday',
  billingName: 'M. Coyle',
  billingEmail: 'billing@meridian.example',
};

export const initialApiKeys: ApiKey[] = [
  {
    name: 'Billing sync',
    prefix: 'mrd_4f1a',
    scopes: 'accounts:read, invoices:write',
    lastUsed: '2 min ago',
  },
  {
    name: 'Data warehouse export',
    prefix: 'mrd_9c02',
    scopes: 'accounts:read, usage:read',
    lastUsed: '6 h ago',
  },
  {
    name: 'Support widget',
    prefix: 'mrd_e77b',
    scopes: 'tickets:write',
    lastUsed: '18 h ago',
  },
  {
    name: 'Staging tests',
    prefix: 'mrd_1d58',
    scopes: 'accounts:read',
    lastUsed: '02 Jun 2026',
  },
];

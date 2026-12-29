import type { Settings } from '../../settings/settings';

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

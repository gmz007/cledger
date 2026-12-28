export interface Settings {
  workspaceName: string;
  region: string;
  fiscalYearStart: string;
  currency: string;
  singleSignOn: boolean;
  twoFactor: boolean;
  personalTokens: boolean;
  sessionTimeout: string;
  renewalAlerts: string;
  alertRecipient: string;
  weeklyDigest: string;
  billingName: string;
  billingEmail: string;
}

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

export type SectionId =
  | 'general'
  | 'authentication'
  | 'notifications'
  | 'data-residency'
  | 'api-keys'
  | 'billing-contact'
  | 'danger-zone';

/** The sections in the order of the menu, with the fields that can be wrong. */
export const sections: {
  id: SectionId;
  label: string;
  fields: (keyof Settings)[];
}[] = [
  { id: 'general', label: 'General', fields: ['workspaceName'] },
  { id: 'authentication', label: 'Authentication', fields: [] },
  { id: 'notifications', label: 'Notifications', fields: ['alertRecipient'] },
  { id: 'data-residency', label: 'Data residency', fields: [] },
  { id: 'api-keys', label: 'API keys', fields: [] },
  {
    id: 'billing-contact',
    label: 'Billing contact',
    fields: ['billingName', 'billingEmail'],
  },
  { id: 'danger-zone', label: 'Danger zone', fields: [] },
];

export interface ApiKey {
  name: string;
  /** The start of the key, which is safe to show. */
  prefix: string;
  scopes: string;
  lastUsed: string;
}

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

export const regionOptions = [
  { value: 'eu-west', label: 'EU West (Dublin)' },
  { value: 'us-east', label: 'US East (Virginia)' },
  { value: 'ap-southeast', label: 'Asia Pacific (Singapore)' },
];

export const fiscalYearOptions = [
  { value: 'january', label: 'January' },
  { value: 'february', label: 'February' },
  { value: 'april', label: 'April' },
  { value: 'july', label: 'July' },
];

export const currencyOptions = [
  { value: 'usd', label: 'USD, US dollar' },
  { value: 'eur', label: 'EUR, euro' },
  { value: 'gbp', label: 'GBP, British pound' },
];

export const timeoutOptions = [
  { value: '1', label: '1 hour' },
  { value: '8', label: '8 hours' },
  { value: '24', label: '24 hours' },
];

export const renewalAlertOptions = [
  { value: '30-14-7', label: '30, 14 and 7 days before renewal' },
  { value: '30', label: '30 days before renewal' },
  { value: 'off', label: 'Off' },
];

export const digestOptions = [
  { value: 'monday', label: 'Mondays, 08:00 UTC' },
  { value: 'friday', label: 'Fridays, 16:00 UTC' },
  { value: 'off', label: 'Off' },
];

const looksLikeEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value.trim());

export function findErrors(settings: Settings) {
  const errors: Partial<Record<keyof Settings, string>> = {};
  if (settings.workspaceName.trim() === '') {
    errors.workspaceName = 'Enter a name for the workspace.';
  }
  if (!looksLikeEmail(settings.alertRecipient)) {
    errors.alertRecipient =
      'Enter an email address, such as ops-leads@meridian.example.';
  }
  if (settings.billingName.trim() === '') {
    errors.billingName = 'Enter the name of the billing contact.';
  }
  if (!looksLikeEmail(settings.billingEmail)) {
    errors.billingEmail =
      'Enter an email address, such as billing@meridian.example.';
  }
  return errors;
}

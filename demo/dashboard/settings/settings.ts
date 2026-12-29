import { looksLikeAddress, type Certificate } from './singleSignOn';

export interface Settings {
  workspaceName: string;
  region: string;
  fiscalYearStart: string;
  currency: string;
  singleSignOn: boolean;
  /** The name of the identity provider. */
  providerName: string;
  metadataUrl: string;
  certificate: Certificate;
  /** Where the identity provider keeps the list of members. */
  scimUrl: string;
  /** How often to load that list, in minutes. */
  directorySync: string;
  /** In minutes. */
  sessionLifetime: string;
  recoveryContact: string;
  twoFactor: boolean;
  personalTokens: boolean;
  sessionTimeout: string;
  renewalAlerts: string;
  alertRecipient: string;
  weeklyDigest: string;
  billingName: string;
  billingEmail: string;
}

/** What the fields of a section need. */
export interface FieldsProps {
  draft: Settings;
  onChange: (part: Partial<Settings>) => void;
  /** Tells that a field has been left, so that it can show its error. */
  onVisit: (name: keyof Settings) => void;
  errorOf: (name: keyof Settings) => string | undefined;
}

export type SectionId =
  | 'general'
  | 'authentication'
  | 'notifications'
  | 'data-residency'
  | 'integrations'
  | 'billing-contact'
  | 'danger-zone';

/** The sections in the order of the menu, with the fields that can be wrong. */
export const sections: {
  id: SectionId;
  label: string;
  fields: (keyof Settings)[];
}[] = [
  { id: 'general', label: 'General', fields: ['workspaceName'] },
  {
    id: 'authentication',
    label: 'Authentication',
    fields: [
      'singleSignOn',
      'providerName',
      'metadataUrl',
      'scimUrl',
      'sessionLifetime',
      'recoveryContact',
    ],
  },
  { id: 'notifications', label: 'Notifications', fields: ['alertRecipient'] },
  { id: 'data-residency', label: 'Data residency', fields: [] },
  { id: 'integrations', label: 'API & integrations', fields: [] },
  {
    id: 'billing-contact',
    label: 'Billing contact',
    fields: ['billingName', 'billingEmail'],
  },
  { id: 'danger-zone', label: 'Danger zone', fields: [] },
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

export type SettingsErrors = Partial<Record<keyof Settings, string>>;

export const sectionsWith = (errors: SettingsErrors) =>
  sections.filter(({ fields }) => fields.some((name) => errors[name]));

const looksLikeEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value.trim());

export function findErrors(settings: Settings) {
  const errors: SettingsErrors = {};
  if (settings.workspaceName.trim() === '') {
    errors.workspaceName = 'Enter a name for the workspace.';
  }
  if (!looksLikeEmail(settings.alertRecipient)) {
    errors.alertRecipient =
      'Enter an email address, such as ops-leads@meridian.example.';
  }
  if (settings.providerName.trim() === '') {
    errors.providerName = 'Enter the name of the identity provider.';
  }
  if (!looksLikeAddress(settings.metadataUrl)) {
    errors.metadataUrl = 'Enter a full address that starts with https://.';
  }
  if (!looksLikeAddress(settings.scimUrl)) {
    errors.scimUrl = 'Enter a full address that starts with https://.';
  }
  const lifetime = Number(settings.sessionLifetime);
  if (!Number.isInteger(lifetime) || lifetime < 15 || lifetime > 10_080) {
    errors.sessionLifetime = 'Enter a whole number from 15 to 10,080.';
  }
  if (!looksLikeEmail(settings.recoveryContact)) {
    errors.recoveryContact =
      'Enter an email address, such as r.adeyemi@meridian.example.';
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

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
  recipients: string;
  weeklyDigest: string;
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
  recipients: 'ops-leads@meridian.example',
  weeklyDigest: 'monday',
};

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

export function findErrors(settings: Settings): SettingsErrors {
  const errors: SettingsErrors = {};
  if (settings.workspaceName.trim() === '') {
    errors.workspaceName = 'Enter a name for the workspace.';
  }
  if (!/^\S+@\S+\.\S+$/.test(settings.recipients.trim())) {
    errors.recipients =
      'Enter an email address, such as ops-leads@meridian.example.';
  }
  return errors;
}

/** Another service that can exchange data with this workspace. */
export interface Integration {
  id: string;
  name: string;
  purpose: string;
  status: 'Connected' | 'Sign-in expired' | 'Not connected';
  /** The address of the workspace at the other service. */
  address: string;
  syncEvery: SyncInterval;
  lastSync: string | null;
}

export type SyncInterval = '15-minutes' | 'hour' | 'day';

export type IntegrationSetup = Pick<Integration, 'address' | 'syncEvery'>;

export const integrationStatusColors = {
  Connected: 'success',
  'Sign-in expired': 'error',
  'Not connected': 'neutral',
} as const;

export const syncOptions: { value: SyncInterval; label: string }[] = [
  { value: '15-minutes', label: 'Every 15 minutes' },
  { value: 'hour', label: 'Every hour' },
  { value: 'day', label: 'Every day' },
];

/** What the button of a service and its dialog are called. */
export const integrationActions = {
  Connected: 'Configure',
  'Sign-in expired': 'Reconnect',
  'Not connected': 'Connect',
} as const;

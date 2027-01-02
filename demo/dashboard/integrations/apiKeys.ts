import { addDays, daysBetween } from '../../shared/dates';
import { today } from '../shared/today';

/** What a key can be allowed to do. */
export const scopes = [
  'accounts:read',
  'accounts:write',
  'invoices:read',
  'invoices:write',
  'tickets:read',
  'tickets:write',
  'usage:read',
  'audit:read',
] as const;

export type Scope = (typeof scopes)[number];

export interface ApiKey {
  /** The start of the key, which is safe to show. Also identifies the key. */
  prefix: string;
  name: string;
  scopes: Scope[];
  createdBy: string;
  created: string;
  lastUsed: string | null;
  /** The last day it works, or null for no end. */
  expires: string | null;
  /** The day it was revoked. */
  revoked?: string;
}

export type NewApiKey = Pick<ApiKey, 'name' | 'scopes' | 'expires'>;

/** The answer to creating a key. The secret can't be loaded again. */
export interface CreatedApiKey {
  key: ApiKey;
  secret: string;
}

export const keyStatusColors = {
  Active: 'success',
  Expiring: 'warning',
  Revoked: 'error',
} as const;

export function statusOfKey({
  revoked,
  expires,
}: ApiKey): keyof typeof keyStatusColors {
  if (revoked) return 'Revoked';
  return expires && daysBetween(today, expires) <= 14 ? 'Expiring' : 'Active';
}

export const lifetimeOptions = [
  { value: '30', label: '30 days' },
  { value: '90', label: '90 days' },
  { value: '365', label: '1 year' },
  { value: 'none', label: 'No end date' },
];

/** The last day of a key that is created today. */
export const expiryAfter = (lifetime: string) =>
  lifetime === 'none' ? null : addDays(today, Number(lifetime));

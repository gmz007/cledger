import {
  FieldError,
  simulateLoad,
  simulateSave,
} from '../../shared/connection';
import type { Settings } from '../settings/settings';
import type { AddressKind, Certificate } from '../settings/singleSignOn';
import { addDays } from '../../shared/dates';
import { today } from '../shared/today';
import { db, find, logEvent, resetDatabase } from '../data';

export async function getSettings(): Promise<Settings> {
  await simulateLoad();
  return db.settings;
}

export async function saveSettings(settings: Settings): Promise<void> {
  await simulateSave();
  const okta = find(db.integrations, ({ id }) => id === 'okta');
  if (settings.singleSignOn && okta.status !== 'Connected') {
    throw new FieldError(
      'singleSignOn',
      'Connect Okta in API & integrations first.',
    );
  }
  refuse('metadataUrl', problemWith('metadata', settings.metadataUrl));
  refuse('scimUrl', problemWith('scim', settings.scimUrl));
  db.settings = settings;
  logEvent('settings.update', settings.workspaceName);
}

/** What is wrong with an address, or null when it works. */
export async function findAddressProblem(
  kind: AddressKind,
  url: string,
): Promise<string | null> {
  await simulateLoad();
  return problemWith(kind, url);
}

/** Returns what is in the file. It isn't used until the settings are saved. */
export async function uploadCertificate(file: File): Promise<Certificate> {
  await simulateSave();
  const content = await file.text();
  if (!content.includes('-----BEGIN CERTIFICATE-----')) {
    throw new FieldError(
      'certificate',
      `${file.name} has no certificate in it.`,
    );
  }
  return {
    fileName: file.name,
    fingerprint: await fingerprintOf(content),
    // The example doesn't read the real date from the file.
    expires: addDays(today, 365),
  };
}

/** Brings back the first records. */
export async function deleteWorkspace(): Promise<void> {
  await simulateSave();
  resetDatabase();
}

/** What the example's identity provider has at an address. */
function problemWith(kind: AddressKind, url: string) {
  const path = kind === 'metadata' ? /\/sso\/saml\/metadata$/ : /\/scim\/v2$/;
  if (path.test(url)) return null;
  return kind === 'metadata'
    ? 'The address returned 404. Check the app ID, and that the metadata is published.'
    : 'The address returned 404. It usually ends in /scim/v2.';
}

function refuse(field: keyof Settings, problem: string | null) {
  if (problem) throw new FieldError(field, problem);
}

async function fingerprintOf(content: string) {
  const hash = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(content),
  );
  return Array.from(new Uint8Array(hash).slice(0, 5), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join(':');
}

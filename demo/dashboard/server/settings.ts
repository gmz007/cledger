import { HttpError, route } from '../../shared/mockServer';
import type { Settings } from '../settings/settings';
import type {
  AddressCheck,
  AddressKind,
  Certificate,
} from '../settings/singleSignOn';
import { addDays, today } from '../shared/dates';
import { db, find, logEvent } from './database';

export const settingsRoutes = [
  route('GET', '/settings', () => db.settings),
  route<Settings>('PUT', '/settings', ({ body }) => {
    const okta = find(db.integrations, ({ id }) => id === 'okta');
    if (body.singleSignOn && okta.status !== 'Connected') {
      throw new HttpError(
        422,
        'Connect Okta in API & integrations first.',
        'singleSignOn',
      );
    }
    refuse('metadataUrl', problemWith('metadata', body.metadataUrl));
    refuse('scimUrl', problemWith('scim', body.scimUrl));
    db.settings = body;
    logEvent('settings.update', body.workspaceName);
  }),
  route('GET', '/address-checks/:id', ({ id, query }): AddressCheck => ({
    problem: problemWith(id as AddressKind, query.get('url') ?? ''),
  })),
  route<{ fileName: string; content: string }>(
    'POST',
    '/certificates',
    async ({ body: { fileName, content } }): Promise<Certificate> => {
      if (!content.includes('-----BEGIN CERTIFICATE-----')) {
        throw new HttpError(
          422,
          `${fileName} has no certificate in it.`,
          'certificate',
        );
      }
      return {
        fileName,
        fingerprint: await fingerprintOf(content),
        // The example doesn't read the real date from the file.
        expires: addDays(today, 365),
      };
    },
  ),
];

/** What the example's identity provider has at an address. */
function problemWith(kind: AddressKind, url: string) {
  const path = kind === 'metadata' ? /\/sso\/saml\/metadata$/ : /\/scim\/v2$/;
  if (path.test(url)) return null;
  return kind === 'metadata'
    ? 'The address returned 404. Check the app ID, and that the metadata is published.'
    : 'The address returned 404. It usually ends in /scim/v2.';
}

function refuse(field: keyof Settings, problem: string | null) {
  if (problem) throw new HttpError(422, problem, field);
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

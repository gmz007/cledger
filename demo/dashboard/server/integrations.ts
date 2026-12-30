import { HttpError, route } from '../../shared/mockServer';
import type { ApiKey, CreatedApiKey, NewApiKey } from '../integrations/apiKeys';
import type { IntegrationSetup } from '../integrations/integrations';
import {
  hasFailed,
  type Delivery,
  type Webhook,
  type WebhookSetup,
} from '../integrations/webhooks';
import { addDays, daysBetween, today } from '../shared/dates';
import { shortName } from '../users/members';
import { rateLimit } from './data/integrations';
import { currentTime, currentUser, db, find, logEvent } from './database';

/** What is under "API & integrations" in the settings. */
export const integrationRoutes = [
  route('GET', '/api-keys', () => db.apiKeys),
  route<NewApiKey>('POST', '/api-keys', ({ body }) => {
    if (db.apiKeys.some(({ name, revoked }) => name === body.name && !revoked))
      throw new HttpError(422, 'Another key has this name.', 'name');
    logEvent('apikey.create', body.name);
    return createKey(body);
  }),
  route('POST', '/api-keys/:id/rotate', ({ id }) => {
    const old = findKey(id);
    updateKey(old, { expires: addDays(today, 1) });
    logEvent('apikey.rotate', old.name);
    const { name, scopes, created, expires } = old;
    return createKey({
      name,
      scopes,
      // For as long as the old one.
      expires: expires && addDays(today, daysBetween(created, expires)),
    });
  }),
  route('DELETE', '/api-keys/:id', ({ id }) => {
    const key = findKey(id);
    updateKey(key, { revoked: today });
    logEvent('apikey.revoke', key.name);
  }),

  route('GET', '/integrations', () => db.integrations),
  route<IntegrationSetup>('PUT', '/integrations/:id', ({ id, body }) => {
    const { name, status } = find(db.integrations, (one) => one.id === id);
    db.integrations = db.integrations.map((one) =>
      one.id === id
        ? { ...one, ...body, status: 'Connected', lastSync: 'Just now' }
        : one,
    );
    logEvent(
      status === 'Connected' ? 'integration.update' : 'integration.connect',
      name,
    );
  }),
  route('DELETE', '/integrations/:id', ({ id }) => {
    const { name } = find(db.integrations, (one) => one.id === id);
    if (id === 'okta' && db.settings.singleSignOn) {
      throw new HttpError(
        409,
        'Members sign in with Okta. Turn off “Enforce single sign-on” first.',
      );
    }
    db.integrations = db.integrations.map((one) =>
      one.id === id ? { ...one, status: 'Not connected', lastSync: null } : one,
    );
    logEvent('integration.disconnect', name);
  }),

  route('GET', '/webhooks', (): Webhook[] =>
    db.webhooks.map((webhook) => ({
      ...webhook,
      failed: deliveriesOf(webhook.id).filter(hasFailed).length,
    })),
  ),
  route<WebhookSetup>('POST', '/webhooks', ({ body }) => {
    checkAddress(body);
    const id = `WH-${++db.lastWebhookNumber}`;
    db.webhooks = [{ ...body, id, sent: 0 }, ...db.webhooks];
    logEvent('webhook.create', body.url);
  }),
  route<WebhookSetup>('PUT', '/webhooks/:id', ({ id, body }) => {
    find(db.webhooks, (webhook) => webhook.id === id);
    checkAddress(body, id);
    db.webhooks = db.webhooks.map((webhook) =>
      webhook.id === id ? { ...webhook, ...body } : webhook,
    );
    logEvent('webhook.update', body.url);
  }),
  route('DELETE', '/webhooks/:id', ({ id }) => {
    const { url } = find(db.webhooks, (webhook) => webhook.id === id);
    db.webhooks = db.webhooks.filter((webhook) => webhook.id !== id);
    logEvent('webhook.delete', url);
  }),
  route('GET', '/webhooks/:id/deliveries', ({ id }) => deliveriesOf(id)),
  route('POST', '/webhooks/:id/test', ({ id }) => {
    find(db.webhooks, (webhook) => webhook.id === id);
    const delivery: Delivery = {
      id: `DLV-${9013 + db.deliveries.length}`,
      webhookId: id,
      time: currentTime(),
      event: 'test',
      status: 200,
    };
    db.deliveries = [delivery, ...db.deliveries];
    db.webhooks = db.webhooks.map((webhook) =>
      webhook.id === id ? { ...webhook, sent: webhook.sent + 1 } : webhook,
    );
  }),
  route('POST', '/deliveries/:id/resend', ({ id }) => {
    find(db.deliveries, (delivery) => delivery.id === id);
    // The outage that made it fail is over.
    db.deliveries = db.deliveries.map((delivery) =>
      delivery.id === id
        ? { ...delivery, status: 200, time: currentTime() }
        : delivery,
    );
  }),

  route('GET', '/rate-limit', () => rateLimit),
];

const findKey = (prefix: string) =>
  find(db.apiKeys, (key) => key.prefix === prefix && !key.revoked);

function updateKey(key: ApiKey, change: Partial<ApiKey>) {
  db.apiKeys = db.apiKeys.map((other) =>
    other === key ? { ...key, ...change } : other,
  );
}

function createKey(fields: NewApiKey): CreatedApiKey {
  const secret = `mrd_${crypto.randomUUID().replaceAll('-', '')}`;
  const key: ApiKey = {
    ...fields,
    prefix: secret.slice(0, 8),
    createdBy: shortName(currentUser()!),
    created: today,
    lastUsed: null,
  };
  db.apiKeys = [key, ...db.apiKeys];
  return { key, secret };
}

const deliveriesOf = (id: string) =>
  db.deliveries
    .filter(({ webhookId }) => webhookId === id)
    .sort((a, b) => b.time.localeCompare(a.time));

function checkAddress({ url }: WebhookSetup, ownId?: string) {
  if (db.webhooks.some((other) => other.url === url && other.id !== ownId)) {
    throw new HttpError(422, 'Another webhook uses this address.', 'url');
  }
}

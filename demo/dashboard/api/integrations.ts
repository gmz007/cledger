import {
  FieldError,
  simulateLoad,
  simulateSave,
} from '../../shared/connection';
import type { ApiKey, CreatedApiKey, NewApiKey } from '../integrations/apiKeys';
import type {
  Integration,
  IntegrationSetup,
} from '../integrations/integrations';
import {
  hasFailed,
  type Delivery,
  type RateLimit,
  type Webhook,
  type WebhookSetup,
} from '../integrations/webhooks';
import { addDays, daysBetween } from '../../shared/dates';
import { today } from '../shared/today';
import { shortName } from '../users/members';
import { rateLimit } from '../integrations/sampleIntegrations';
import { currentTime, currentUser, db, find, logEvent } from '../data';

export async function getApiKeys(): Promise<ApiKey[]> {
  await simulateLoad();
  return db.apiKeys;
}

export async function createApiKey(key: NewApiKey): Promise<CreatedApiKey> {
  await simulateSave();
  if (db.apiKeys.some(({ name, revoked }) => name === key.name && !revoked)) {
    throw new FieldError('name', 'Another key has this name.');
  }
  logEvent('apikey.create', key.name);
  return createKey(key);
}

/** Returns a new key. The old one works for one more day. */
export async function rotateApiKey(old: ApiKey): Promise<CreatedApiKey> {
  await simulateSave();
  const { prefix, name, scopes, created, expires } = old;
  updateKey(prefix, { expires: addDays(today, 1) });
  logEvent('apikey.rotate', name);
  return createKey({
    name,
    scopes,
    // For as long as the old one.
    expires: expires && addDays(today, daysBetween(created, expires)),
  });
}

export async function revokeApiKey({ prefix, name }: ApiKey): Promise<void> {
  await simulateSave();
  updateKey(prefix, { revoked: today });
  logEvent('apikey.revoke', name);
}

export async function getIntegrations(): Promise<Integration[]> {
  await simulateLoad();
  return db.integrations;
}

/** Connects a service, or changes one that is connected. */
export async function setUpIntegration({
  id,
  ...setup
}: { id: string } & IntegrationSetup): Promise<void> {
  await simulateSave();
  const { name, status } = find(db.integrations, (one) => one.id === id);
  updateIntegration(id, {
    ...setup,
    status: 'Connected',
    lastSync: 'Just now',
  });
  logEvent(
    status === 'Connected' ? 'integration.update' : 'integration.connect',
    name,
  );
}

export async function disconnectIntegration({
  id,
  name,
}: Integration): Promise<void> {
  await simulateSave();
  if (id === 'okta' && db.settings.singleSignOn) {
    throw new Error(
      'Members sign in with Okta. Turn off “Enforce single sign-on” first.',
    );
  }
  updateIntegration(id, { status: 'Not connected', lastSync: null });
  logEvent('integration.disconnect', name);
}

export async function getWebhooks(): Promise<Webhook[]> {
  await simulateLoad();
  return db.webhooks.map((webhook) => ({
    ...webhook,
    failed: deliveriesOf(webhook.id).filter(hasFailed).length,
  }));
}

/** Without an ID, adds a new one. */
export async function saveWebhook({
  id,
  ...setup
}: { id?: string } & WebhookSetup): Promise<void> {
  await simulateSave();
  checkAddress(setup, id);
  if (id) {
    db.webhooks = db.webhooks.map((webhook) =>
      webhook.id === id ? { ...webhook, ...setup } : webhook,
    );
  } else {
    const newId = `WH-${++db.lastWebhookNumber}`;
    db.webhooks = [{ ...setup, id: newId, sent: 0 }, ...db.webhooks];
  }
  logEvent(id ? 'webhook.update' : 'webhook.create', setup.url);
}

export async function deleteWebhook({ id, url }: Webhook): Promise<void> {
  await simulateSave();
  db.webhooks = db.webhooks.filter((webhook) => webhook.id !== id);
  logEvent('webhook.delete', url);
}

export async function testWebhook({ id }: Webhook): Promise<void> {
  await simulateSave();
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
}

export async function getDeliveries(webhookId: string): Promise<Delivery[]> {
  await simulateLoad();
  return deliveriesOf(webhookId);
}

export async function resendDelivery({ id }: Delivery): Promise<void> {
  await simulateSave();
  // The outage that made it fail is over.
  db.deliveries = db.deliveries.map((delivery) =>
    delivery.id === id
      ? { ...delivery, status: 200, time: currentTime() }
      : delivery,
  );
}

export async function getRateLimit(): Promise<RateLimit> {
  await simulateLoad();
  return rateLimit;
}

function updateKey(prefix: string, fields: Partial<ApiKey>) {
  db.apiKeys = db.apiKeys.map((key) =>
    key.prefix === prefix ? { ...key, ...fields } : key,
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
    throw new FieldError('url', 'Another webhook uses this address.');
  }
}

function updateIntegration(id: string, fields: Partial<Integration>) {
  db.integrations = db.integrations.map((one) =>
    one.id === id ? { ...one, ...fields } : one,
  );
}

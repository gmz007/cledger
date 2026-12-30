import { change, load } from '../../shared/loadAndChange';
import { db, logEvent, ofAccount } from './database';

export const eventsQuery = (accountId?: string) =>
  load(['events', accountId], () => ofAccount(db.events, accountId));

/** For how many months events are kept. */
export const auditRetentionQuery = load(
  ['audit-retention'],
  () => db.auditRetention,
);

export const saveAuditRetention = change((months: number) => {
  db.auditRetention = months;
  logEvent('settings.update', `Audit log kept for ${months} months`);
});

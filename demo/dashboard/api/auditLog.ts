import { simulateLoad, simulateSave } from '../../shared/connection';
import type { AuditEvent } from '../audit/events';
import { db, logEvent, ofAccount } from './database';

export async function getEvents(accountId?: string): Promise<AuditEvent[]> {
  await simulateLoad();
  return ofAccount(db.events, accountId);
}

/** For how many months events are kept. */
export async function getAuditRetention(): Promise<number> {
  await simulateLoad();
  return db.auditRetention;
}

export async function saveAuditRetention(months: number): Promise<void> {
  await simulateSave();
  db.auditRetention = months;
  logEvent('settings.update', `Audit log kept for ${months} months`);
}

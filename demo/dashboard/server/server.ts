import { createServer, route } from '../../shared/mockServer';
import type { Account, AccountChange, NewAccount } from '../accounts/accounts';
import type { AuditEvent } from '../audit/events';
import { addDays, today } from '../shared/dates';
import { changeAccounts, undoAccountChange } from './accountChanges';
import { db, find, logEvent, ofAccount, resetDatabase } from './database';
import { billingRoutes } from './billing';
import { callsByDay, closedMonths } from './history';
import { integrationRoutes } from './integrations';
import { memberRoutes } from './members';
import { settingsRoutes } from './settings';
import { supportRoutes } from './support';
import { viewRoutes } from './views';

/** The backend of the example, with everything it can be asked. */
export const server = createServer([
  ...memberRoutes,

  route('GET', '/accounts', () => db.accounts),
  route('GET', '/accounts/:id', ({ id }) =>
    find(db.accounts, (account) => account.id === id),
  ),
  route<NewAccount>('POST', '/accounts', ({ body }) => {
    const account: Account = {
      ...body,
      id: nextAccountId(db.accounts, db.events),
      about: '',
      since: today,
      renews: addDays(today, 365),
      status: 'Onboarding',
      paymentMethod: 'Bank transfer',
      apiCalls: 0,
      storage: 0,
    };
    db.accounts = [account, ...db.accounts];
    logEvent('account.create', account.name, { accountId: account.id });
    return account;
  }),
  route('DELETE', '/accounts/:id', ({ id }) => {
    const { name } = find(db.accounts, (account) => account.id === id);
    // Its invoices are kept.
    db.accounts = db.accounts.filter((account) => account.id !== id);
    db.tickets = db.tickets.filter(({ accountId }) => accountId !== id);
    logEvent('account.delete', name, { accountId: id });
  }),
  route<AccountChange>('POST', '/account-changes', ({ body }) =>
    changeAccounts(body),
  ),
  route('DELETE', '/account-changes/:id', ({ id }) => undoAccountChange(id)),

  route('GET', '/revenue/months', () => closedMonths),
  route('GET', '/usage/days', () => callsByDay(db.accounts)),

  ...billingRoutes,
  ...supportRoutes,

  route('GET', '/events', ({ query }) => ofAccount(db.events, query)),
  route('GET', '/audit-retention', () => ({ months: db.auditRetention })),
  route<{ months: number }>('PUT', '/audit-retention', ({ body }) => {
    db.auditRetention = body.months;
    logEvent('settings.update', `Audit log kept for ${body.months} months`);
  }),

  ...settingsRoutes,
  ...integrationRoutes,
  ...viewRoutes,
  route('DELETE', '/workspace', () => {
    resetDatabase();
  }),
]);

/** An ID that no account has had. The events remember the deleted ones. */
export function nextAccountId(accounts: Account[], events: AuditEvent[]) {
  const ids = [
    ...accounts.map(({ id }) => id),
    ...events.map(({ accountId }) => accountId ?? ''),
  ];
  const numbers = ids.map((id) => Number(id.replace('ACC-', '')));
  return `ACC-${Math.max(...numbers) + 1}`;
}

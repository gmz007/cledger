import { change, load } from '../../shared/loadAndChange';
import type { Account, AccountChange, NewAccount } from '../accounts/accounts';
import type { AuditEvent, EventCode } from '../audit/events';
import { addDays, addMonths, today } from '../shared/dates';
import { closedMonths } from '../usage/sampleHistory';
import { db, find, logEvent } from './database';

export const accountsQuery = load(['accounts'], () => db.accounts);

/** Null when there is no such account. */
export const accountQuery = (id: string) =>
  load(
    ['accounts', id],
    () => db.accounts.find((account) => account.id === id) ?? null,
  );

export const revenueQuery = load(['revenue'], () => closedMonths);

export const addAccount = change((fields: NewAccount): Account => {
  const account: Account = {
    ...fields,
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
});

/** Also deletes its tickets. Its invoices are kept. */
export const deleteAccount = change((id: string) => {
  const { name } = find(db.accounts, (account) => account.id === id);
  db.accounts = db.accounts.filter((account) => account.id !== id);
  db.tickets = db.tickets.filter(({ accountId }) => accountId !== id);
  logEvent('account.delete', name, { accountId: id });
});

/** Returns the accounts as they are now, and what they had before, to undo it. */
export const changeAccounts = change((accountChange: AccountChange) => {
  const { type, accountIds } = accountChange;
  const before = db.accounts.filter(({ id }) => accountIds.includes(id));
  const accounts = before.map((account) => ({
    ...account,
    ...newFields(account, accountChange),
  }));
  replaceAccounts(accounts);
  for (const { id, name } of accounts) {
    logEvent(events[type], name, { accountId: id });
  }
  const previous = before.map((account) => ({
    id: account.id,
    ...pick(account, newFields(account, accountChange)),
  }));
  return { accounts, previous };
});

/** Takes what changeAccounts returned as `previous`. */
export const undoAccountChange = change((previous: Partial<Account>[]) => {
  // Some may have been deleted since.
  const restored = db.accounts.flatMap((account) => {
    const fields = previous.find(({ id }) => id === account.id);
    return fields ? [{ ...account, ...fields }] : [];
  });
  replaceAccounts(restored);
  for (const { id, name } of restored) {
    logEvent('account.restore', name, { accountId: id });
  }
});

/** An ID that no account has had. The events remember the deleted ones. */
export function nextAccountId(accounts: Account[], events: AuditEvent[]) {
  const ids = [
    ...accounts.map(({ id }) => id),
    ...events.map(({ accountId }) => accountId ?? ''),
  ];
  const numbers = ids.map((id) => Number(id.replace('ACC-', '')));
  return `ACC-${Math.max(...numbers) + 1}`;
}

const events: Record<AccountChange['type'], EventCode> = {
  suspend: 'account.suspend',
  reactivate: 'account.reactivate',
  renew: 'account.renew',
  reassign: 'account.update',
  'change-plan': 'account.change_plan',
};

/** The fields that a change gives an account. */
function newFields(account: Account, change: AccountChange): Partial<Account> {
  switch (change.type) {
    case 'suspend':
      return { status: 'Suspended', statusBefore: account.status };
    case 'reactivate':
      return { status: account.statusBefore ?? 'Active' };
    case 'renew':
      return { status: 'Active', renews: addMonths(account.renews, 12) };
    case 'reassign':
      return { owner: change.owner };
    case 'change-plan':
      return { plan: change.plan };
  }
}

function replaceAccounts(changed: Account[]) {
  db.accounts = db.accounts.map(
    (account) => changed.find(({ id }) => id === account.id) ?? account,
  );
}

/** Only the fields that change, so that undo keeps any later changes. */
const pick = (account: Account, fields: Partial<Account>): Partial<Account> =>
  Object.fromEntries(
    Object.entries(account).filter(([field]) => field in fields),
  );

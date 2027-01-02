import { simulateLoad, simulateSave } from '../../shared/connection';
import {
  canMoveTo,
  isPaying,
  totalSeats,
  yearlyRevenue,
  type Account,
  type AccountChange,
  type AccountStatus,
  type MonthlyRevenue,
  type NewAccount,
} from '../accounts/accounts';
import { regionOf } from '../accounts/regions';
import type { AuditEvent, EventCode } from '../audit/events';
import { addDays, addMonths } from '../../shared/dates';
import { today } from '../shared/today';
import { closedMonths } from '../usage/sampleHistory';
import { db, find, logEvent } from '../data';
import {
  hasText,
  toPage,
  type ListRequest,
  type Orders,
  type Page,
} from '../../shared/lists';

export async function getAccounts(): Promise<Account[]> {
  await simulateLoad();
  return db.accounts;
}

export interface AccountFilters {
  query: string;
  status: string;
  owner: string;
  region: string;
}

export async function searchAccounts(
  request: ListRequest<AccountFilters>,
): Promise<Page<Account>> {
  await simulateLoad();
  const { filters, ids } = request;
  const matching = db.accounts.filter(
    (account) =>
      matches(account, filters) && (!ids || ids.includes(account.id)),
  );
  return toPage(matching, request, accountOrders);
}

export interface AccountSummary {
  accounts: number;
  seats: number;
  byStatus: Partial<Record<AccountStatus, number>>;
  /** Everyone who looks after an account. */
  owners: string[];
}

export async function getAccountSummary(): Promise<AccountSummary> {
  await simulateLoad();
  const byStatus: AccountSummary['byStatus'] = {};
  for (const { status } of db.accounts) {
    byStatus[status] = (byStatus[status] ?? 0) + 1;
  }
  return {
    accounts: db.accounts.length,
    seats: totalSeats(db.accounts),
    byStatus,
    owners: [...new Set(db.accounts.map(({ owner }) => owner))],
  };
}

/** The name of every account, to choose one. */
export async function getAccountNames(): Promise<
  Pick<Account, 'id' | 'name'>[]
> {
  await simulateLoad();
  return db.accounts.map(({ id, name }) => ({ id, name }));
}

/** Null when there is no such account. */
export async function getAccount(id: string): Promise<Account | null> {
  await simulateLoad();
  return db.accounts.find((account) => account.id === id) ?? null;
}

export async function getRevenue(): Promise<MonthlyRevenue[]> {
  await simulateLoad();
  return closedMonths;
}

export async function addAccount(fields: NewAccount): Promise<Account> {
  await simulateSave();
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
}

/** Also deletes its tickets. Its invoices are kept. */
export async function deleteAccount(id: string): Promise<void> {
  await simulateSave();
  const { name } = find(db.accounts, (account) => account.id === id);
  db.accounts = db.accounts.filter((account) => account.id !== id);
  db.tickets = db.tickets.filter(({ accountId }) => accountId !== id);
  logEvent('account.delete', name, { accountId: id });
}

/** Returns the accounts as they are now, and what they had before, to undo it. */
export async function changeAccounts(
  accountChange: AccountChange,
): Promise<{ accounts: Account[]; previous: Partial<Account>[] }> {
  await simulateSave();
  const { type, accountIds } = accountChange;
  const before = db.accounts.filter(
    (account) =>
      accountIds.includes(account.id) && isChanged(account, accountChange),
  );
  const accounts = before.map((account) => ({
    ...account,
    ...newFields(account, accountChange),
  }));
  replaceAccounts(accounts);
  for (const { id, name } of accounts) {
    logEvent(events[type], name, {
      accountId: id,
      reason:
        accountChange.type === 'change-plan' ? accountChange.reason : undefined,
    });
  }
  const previous = before.map((account) => ({
    id: account.id,
    ...pick(account, newFields(account, accountChange)),
  }));
  return { accounts, previous };
}

/** Takes what changeAccounts returned as `previous`. */
export async function undoAccountChange(
  previous: Partial<Account>[],
): Promise<void> {
  await simulateSave();
  // Some may have been deleted since.
  const restored = db.accounts.flatMap((account) => {
    const fields = previous.find(({ id }) => id === account.id);
    return fields ? [{ ...account, ...fields }] : [];
  });
  replaceAccounts(restored);
  for (const { id, name } of restored) {
    logEvent('account.restore', name, { accountId: id });
  }
}

/** An ID that no account has had. The events remember the deleted ones. */
export function nextAccountId(accounts: Account[], events: AuditEvent[]) {
  const ids = [
    ...accounts.map(({ id }) => id),
    ...events.map(({ accountId }) => accountId ?? ''),
  ];
  const numbers = ids.map((id) => Number(id.replace('ACC-', '')));
  return `ACC-${Math.max(...numbers) + 1}`;
}

const accountOrders: Orders<Account> = {
  name: (a, b) => a.name.localeCompare(b.name),
  owner: (a, b) => a.owner.localeCompare(b.owner),
  seats: (a, b) => a.seats - b.seats,
  revenue: (a, b) => yearlyRevenue(a) - yearlyRevenue(b),
  renews: (a, b) => a.renews.localeCompare(b.renews),
};

function matches(account: Account, filters: AccountFilters) {
  const { id, name, location, owner, plan, status } = account;
  return (
    hasText(filters.query, [id, name, location, owner, plan, status]) &&
    (filters.status === 'all' || filters.status === status) &&
    (filters.owner === 'all' || filters.owner === owner) &&
    (filters.region === 'all' || filters.region === regionOf(account))
  );
}

const events: Record<AccountChange['type'], EventCode> = {
  suspend: 'account.suspend',
  reactivate: 'account.reactivate',
  renew: 'account.renew',
  reassign: 'account.update',
  'change-plan': 'account.change_plan',
};

/** Whether a change does something to an account that is chosen for it. */
function isChanged(account: Account, change: AccountChange) {
  switch (change.type) {
    case 'suspend':
      // Suspending one again would lose the status it goes back to.
      return isPaying(account);
    case 'change-plan':
      return canMoveTo(account, change.plan);
    default:
      return true;
  }
}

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
      // Going back to the plan it has calls off a later move at once.
      return change.startsOn > today && change.plan !== account.plan
        ? { nextPlan: { plan: change.plan, startsOn: change.startsOn } }
        : { plan: change.plan, nextPlan: undefined };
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
    Object.keys(fields).map((field) => [
      field,
      account[field as keyof Account],
    ]),
  );

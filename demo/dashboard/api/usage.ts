import { simulateLoad } from '../../shared/connection';
import type { Account } from '../accounts/accounts';
import { callsByDay } from '../usage/sampleHistory';
import {
  callQuota,
  overage,
  quotaUsed,
  storageQuota,
  totalCalls,
  type DailyCalls,
} from '../usage/usage';
import { db } from '../data';
import {
  hasText,
  toPage,
  type ListRequest,
  type Orders,
  type Page,
} from '../../shared/lists';

export async function getDailyCalls(): Promise<DailyCalls[]> {
  await simulateLoad();
  return callsByDay(db.accounts);
}

export interface UsageFilters {
  query: string;
  plan: string;
}

/** The accounts, from the most to the least of their quota used. */
export async function searchUsage(
  request: ListRequest<UsageFilters>,
): Promise<Page<Account>> {
  await simulateLoad();
  const { query, plan } = request.filters;
  const matching = db.accounts
    .filter(
      (account) =>
        hasText(query, [account.name]) &&
        (plan === 'all' || plan === account.plan),
    )
    .sort((a, b) => quotaUsed(b) - quotaUsed(a));
  return toPage(matching, request, usageOrders);
}

export interface UsageSummary {
  accounts: number;
  calls: number;
  callsIncluded: number;
  storage: number;
  storageIncluded: number;
  /** How many accounts used at least 90%, but not more than all. */
  nearQuota: number;
  overQuota: number;
  /** What the calls above the quotas cost. */
  overage: number;
}

export async function getUsageSummary(): Promise<UsageSummary> {
  await simulateLoad();
  const { accounts } = db;
  const used = accounts.map(quotaUsed);
  return {
    accounts: accounts.length,
    calls: totalCalls(accounts),
    callsIncluded: sum(accounts, callQuota),
    storage: sum(accounts, ({ storage }) => storage),
    storageIncluded: sum(accounts, storageQuota),
    nearQuota: used.filter((share) => share >= 0.9 && share <= 1).length,
    overQuota: used.filter((share) => share > 1).length,
    overage: sum(accounts, overage),
  };
}

const usageOrders: Orders<Account> = {
  name: (a, b) => a.name.localeCompare(b.name),
  apiCalls: (a, b) => a.apiCalls - b.apiCalls,
  quota: (a, b) => quotaUsed(a) - quotaUsed(b),
  overage: (a, b) => overage(a) - overage(b),
  storage: (a, b) => a.storage - b.storage,
};

const sum = (accounts: Account[], valueOf: (account: Account) => number) =>
  accounts.reduce((total, account) => total + valueOf(account), 0);

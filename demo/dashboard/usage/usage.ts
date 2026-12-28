import { plans, type Account } from '../accounts/accounts';

/** The price of 1,000 calls to the API above the quota. */
export const overagePrice = 0.4;

export const callQuota = ({ plan, seats }: Account) =>
  plans[plan].apiCalls * seats;

export const storageQuota = ({ plan, seats }: Account) =>
  plans[plan].storage * seats;

export const quotaUsed = (account: Account) =>
  account.apiCalls / callQuota(account);

export const overage = (account: Account) =>
  Math.round(
    (Math.max(account.apiCalls - callQuota(account), 0) / 1000) * overagePrice,
  );

export const totalCalls = (accounts: Account[]) =>
  accounts.reduce((total, { apiCalls }) => total + apiCalls, 0);

/**
 * How busy each day of August was. Fewer inspections happen at weekends, and
 * the last day is only half over.
 */
const dayShares = [
  41, 34, 88, 92, 94, 93, 86, 43, 35, 90, 95, 97, 95, 89, 44, 37, 93, 98, 101,
  99, 92, 46, 38, 97, 102, 104, 103, 95, 47, 39, 58,
];

/** Spreads the calls of the month over its days. */
export function callsByDay(accounts: Account[]) {
  const callsPerShare =
    totalCalls(accounts) / dayShares.reduce((total, share) => total + share);
  return dayShares.map((share) => Math.round(share * callsPerShare));
}

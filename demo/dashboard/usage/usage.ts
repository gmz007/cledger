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

export interface DailyCalls {
  date: string;
  calls: number;
}

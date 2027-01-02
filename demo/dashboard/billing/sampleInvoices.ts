import { plans, type Account } from '../accounts/accounts';
import type { Invoice, PlanInvoice } from './invoices';
import { addDays, addMonths } from '../../shared/dates';
import { today } from '../shared/today';
import { initialAccounts } from '../accounts/sampleAccounts';

/** The invoices that didn't go as they should, by account and issue date. */
const unpaid: Record<string, string[]> = {
  // The card expired.
  'ACC-3402': ['2026-03-16', '2026-06-16'],
  'ACC-3077': ['2026-06-03'],
  // Waits for an invoice that shows the tax.
  'ACC-3217': ['2026-06-27'],
  'ACC-3390': ['2026-07-05'],
  'ACC-3164': ['2026-05-20'],
};
/** Charged for more seats than the 276 there are. */
const credited = { accountId: 'ACC-3139', issued: '2026-07-28', seats: 291 };

const isCredited = (account: Account, issued: string) =>
  account.id === credited.accountId && issued === credited.issued;

function firstStatus(account: Account, issued: string): Invoice['status'] {
  if (isCredited(account, issued)) return 'Credited';
  if (unpaid[account.id]?.includes(issued)) return 'Open';
  // Cards and direct debits are charged at once. A transfer takes a while.
  const isWaiting =
    account.paymentMethod === 'Bank transfer' && addDays(issued, 30) >= today;
  return isWaiting ? 'Open' : 'Paid';
}

/** Every three months from the day the account joined, for the last year. */
function issueDates({ since }: Account) {
  const dates = [];
  for (let date = since; date <= today; date = addMonths(date, 3)) {
    if (date > addMonths(today, -12)) dates.push(date);
  }
  return dates;
}

/** The newest first. */
export const initialInvoices: Invoice[] = initialAccounts
  .flatMap((account) =>
    issueDates(account).map((issued) => ({ account, issued })),
  )
  .sort((a, b) => a.issued.localeCompare(b.issued))
  .map(({ account, issued }, index): PlanInvoice => {
    const seats = isCredited(account, issued) ? credited.seats : account.seats;
    return {
      kind: 'plan',
      id: `INV-${24_051 + index}`,
      accountId: account.id,
      billedTo: account.name,
      issued,
      periodStart: issued,
      due: addDays(issued, 30),
      plan: account.plan,
      seats,
      amount: plans[account.plan].price * seats * 3,
      paymentMethod: account.paymentMethod,
      status: firstStatus(account, issued),
    };
  })
  .reverse();

import {
  initialAccounts,
  plans,
  type Account,
  type PaymentMethod,
  type Plan,
} from '../accounts/accounts';
import { addDays, addMonths, daysBetween, today } from '../shared/dates';

export interface Invoice {
  id: string;
  accountId: string;
  /** The name on the invoice, which is kept if the account is deleted. */
  billedTo: string;
  issued: string;
  due: string;
  plan: Plan;
  seats: number;
  amount: number;
  paymentMethod: PaymentMethod;
  status: 'Open' | 'Paid' | 'Credited';
}

export const invoiceStatuses = ['Open', 'Overdue', 'Paid', 'Credited'] as const;

/** The status to show: an open invoice may also be overdue. */
export const statusOf = (invoice: Invoice): (typeof invoiceStatuses)[number] =>
  daysOverdue(invoice) > 0 ? 'Overdue' : invoice.status;

export const daysOverdue = ({ status, due }: Invoice) =>
  status === 'Open' ? Math.max(daysBetween(due, today), 0) : 0;

export const totalAmount = (invoices: Invoice[]) =>
  invoices.reduce((total, { amount }) => total + amount, 0);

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
const credited: Record<string, string[]> = {
  // Charged for 291 seats in place of 276.
  'ACC-3139': ['2026-07-28'],
};

function firstStatus(account: Account, issued: string): Invoice['status'] {
  if (credited[account.id]?.includes(issued)) return 'Credited';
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
  .map(({ account, issued }, index) => ({
    id: `INV-${24_051 + index}`,
    accountId: account.id,
    billedTo: account.name,
    issued,
    due: addDays(issued, 30),
    plan: account.plan,
    seats: account.seats,
    amount: plans[account.plan].price * account.seats * 3,
    paymentMethod: account.paymentMethod,
    status: firstStatus(account, issued),
  }))
  .reverse();

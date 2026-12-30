import type { PaymentMethod, Plan } from '../accounts/accounts';
import { daysBetween, today } from '../shared/dates';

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

export type InvoiceAction = 'pay' | 'remind' | 'credit';

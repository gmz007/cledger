import type { PaymentMethod, Plan } from '../accounts/accounts';
import { daysBetween, today } from '../shared/dates';

export interface Invoice {
  id: string;
  accountId: string;
  /** The name on the invoice, which is kept if the account is deleted. */
  billedTo: string;
  issued: string;
  /** The first day of the three months it is for. */
  periodStart: string;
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

/** How long money has been overdue, with the last day of each group. */
export const ages = [
  { label: 'Not due', axisLabel: '0', until: 0 },
  { label: '1–30 days', axisLabel: '1–30', until: 30 },
  { label: '31–60 days', axisLabel: '31–60', until: 60 },
  { label: '61–90 days', axisLabel: '61–90', until: 90 },
  { label: 'Over 90 days', axisLabel: '>90', until: Infinity },
];

/** How to order invoices by each column that can be sorted. */
export const invoiceOrders = {
  billedTo: (a: Invoice, b: Invoice) => a.billedTo.localeCompare(b.billedTo),
  issued: (a: Invoice, b: Invoice) => a.issued.localeCompare(b.issued),
  due: (a: Invoice, b: Invoice) => a.due.localeCompare(b.due),
  amount: (a: Invoice, b: Invoice) => a.amount - b.amount,
};

export const totalAmount = (invoices: Pick<Invoice, 'amount'>[]) =>
  invoices.reduce((total, { amount }) => total + amount, 0);

/** An invoice that the next billing run would issue. */
export type BillingRunItem = Pick<
  Invoice,
  'accountId' | 'billedTo' | 'periodStart' | 'amount'
>;

export type InvoiceAction = 'pay' | 'remind' | 'credit';

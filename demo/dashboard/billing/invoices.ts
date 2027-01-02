import { plans, type PaymentMethod, type Plan } from '../accounts/accounts';
import { daysBetween, formatDate } from '../../shared/dates';
import { today } from '../shared/today';

/** One for three months of a plan, or one that was written for other work. */
export type Invoice = PlanInvoice | WorkInvoice;

interface InvoiceBase {
  id: string;
  accountId: string;
  /** The name on the invoice, which is kept if the account is deleted. */
  billedTo: string;
  issued: string;
  due: string;
  amount: number;
  paymentMethod: PaymentMethod;
  status: 'Draft' | 'Scheduled' | 'Open' | 'Paid' | 'Credited';
  /** When the customer first looked at it. */
  openedAt?: string;
  /** When the customer said that the money is on its way. */
  transferAt?: string;
  /** How and when it was paid, which isn't known for older ones. */
  payment?: { method: string; paidAt: string };
}

/** What the billing run issues. */
export interface PlanInvoice extends InvoiceBase {
  kind: 'plan';
  /** The first day of the three months it is for. */
  periodStart: string;
  plan: Plan;
  seats: number;
}

/** What someone writes for work outside the plan, such as training. */
export interface WorkInvoice extends InvoiceBase, WrittenInvoice {
  kind: 'work';
  /** When it will be sent, while it is scheduled. */
  sendAt?: string;
}

/** What a person fills in to write an invoice. */
export interface WrittenInvoice {
  accountId: string;
  issued: string;
  due: string;
  items: InvoiceItem[];
  /** The customer's own number for it, such as a purchase order. */
  reference: string;
  note: string;
  attachments: File[];
  /** Whether the customer gets an email before it is due. */
  remindsBefore: boolean;
}

export interface InvoiceItem {
  work: string;
  quantity: number;
  /** For each. */
  price: number;
}

export const priceOf = ({ quantity, price }: InvoiceItem) => quantity * price;

/** The lines of an invoice, as the customer reads them. */
export const itemsOf = (invoice: Invoice): InvoiceItem[] =>
  invoice.kind === 'work'
    ? invoice.items
    : [
        {
          work: `${invoice.plan} plan, three months from ${formatDate(invoice.periodStart)}`,
          quantity: invoice.seats,
          price: plans[invoice.plan].price * 3,
        },
      ];

/** Whether the customer has it. */
export const isIssued = ({ status }: Invoice) =>
  status !== 'Draft' && status !== 'Scheduled';

export const canEdit = (invoice: Invoice): invoice is WorkInvoice =>
  invoice.kind === 'work' && (!isIssued(invoice) || invoice.status === 'Open');

export const invoiceStatuses = [
  'Draft',
  'Scheduled',
  'Open',
  'Overdue',
  'Paid',
  'Credited',
] as const;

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
  PlanInvoice,
  'accountId' | 'billedTo' | 'periodStart' | 'amount'
>;

export type InvoiceAction = 'pay' | 'remind' | 'credit';

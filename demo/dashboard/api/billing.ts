import { simulateLoad, simulateSave } from '../../shared/connection';
import type { DateRange } from 'cledger';
import {
  paymentMethods,
  plans,
  type Account,
  type PaymentMethod,
} from '../accounts/accounts';
import type { EventCode } from '../audit/events';
import {
  ages,
  daysOverdue,
  invoiceOrders,
  isIssued,
  statusOf,
  totalAmount,
  type BillingRunItem,
  type Invoice,
  type InvoiceAction,
  type PlanInvoice,
} from '../billing/invoices';
import { addDays, addMonths, isWithin } from '../../shared/dates';
import { today } from '../shared/today';
import { currentTime, db, find, logEvent, ofAccount } from '../data';
import {
  hasText,
  toPage,
  type ListRequest,
  type Page,
} from '../../shared/lists';

export async function getInvoices(accountId?: string): Promise<Invoice[]> {
  await simulateLoad();
  return ofAccount(db.invoices, accountId);
}

export interface InvoiceFilters {
  query: string;
  status: string;
  method: string;
  issued: DateRange | null;
}

/** An invoice, and whether its account is still there. */
export type ListedInvoice = Invoice & { hasAccount: boolean };

export async function searchInvoices(
  request: ListRequest<InvoiceFilters>,
): Promise<Page<ListedInvoice>> {
  await simulateLoad();
  const { filters } = request;
  const matching = db.invoices
    .map(withHasAccount)
    .filter(
      (invoice) =>
        hasText(filters.query, [invoice.id, invoice.billedTo]) &&
        (filters.status === 'all' || filters.status === statusOf(invoice)) &&
        (filters.method === 'all' ||
          filters.method === invoice.paymentMethod) &&
        isWithin(invoice.issued, filters.issued),
    );
  return toPage(matching, request, invoiceOrders);
}

/** Null when there is no such invoice. */
export async function getInvoice(id: string): Promise<ListedInvoice | null> {
  await simulateLoad();
  const invoice = db.invoices.find((other) => other.id === id);
  return invoice ? withHasAccount(invoice) : null;
}

const withHasAccount = (invoice: Invoice): ListedInvoice => ({
  ...invoice,
  hasAccount: db.accounts.some(({ id }) => id === invoice.accountId),
});

/** The financial year starts in February. */
export const quarterStart = '2026-08-01';

export interface BillingSummary {
  invoices: number;
  issuedThisQuarter: number;
  outstanding: Total;
  dueSoon: Total;
  overdue: Total;
  overdueAccounts: number;
  overdueFor60Days: number;
  /** The amount outstanding for each of the ages, in that order. */
  byAge: number[];
  byMethod: { method: PaymentMethod; accounts: number; overdue: number }[];
  /** What was done about late payments. */
  reminders: number;
  retries: number;
  credits: number;
}

interface Total {
  count: number;
  amount: number;
}

export async function getBillingSummary(): Promise<BillingSummary> {
  await simulateLoad();
  const { accounts, events } = db;
  const invoices = db.invoices.filter(isIssued);
  const open = invoices.filter(({ status }) => status === 'Open');
  const overdue = open.filter((invoice) => daysOverdue(invoice) > 0);
  const inTwoWeeks = addDays(today, 14);
  const countEvents = (code: EventCode) =>
    events.filter(({ event }) => event === code).length;

  return {
    invoices: invoices.length,
    issuedThisQuarter: totalAmount(
      invoices.filter(({ issued }) => issued >= quarterStart),
    ),
    outstanding: totalOf(open),
    dueSoon: totalOf(
      open.filter(({ due }) => due >= today && due <= inTwoWeeks),
    ),
    overdue: totalOf(overdue),
    overdueAccounts: new Set(overdue.map(({ accountId }) => accountId)).size,
    overdueFor60Days: overdue.filter((invoice) => daysOverdue(invoice) > 60)
      .length,
    byAge: ages.map(({ until }, index) => {
      const from = ages[index - 1]?.until ?? -1;
      return totalAmount(
        open.filter((invoice) => {
          const late = daysOverdue(invoice);
          return late > from && late <= until;
        }),
      );
    }),
    byMethod: paymentMethods.map((method) => ({
      method,
      accounts: accounts.filter(({ paymentMethod }) => paymentMethod === method)
        .length,
      overdue: totalAmount(
        overdue.filter(({ paymentMethod }) => paymentMethod === method),
      ),
    })),
    reminders: countEvents('invoice.remind'),
    retries: countEvents('payment.retry'),
    credits: countEvents('invoice.credit'),
  };
}

const totalOf = (invoices: Invoice[]): Total => ({
  count: invoices.length,
  amount: totalAmount(invoices),
});

/** What a billing run until that day would issue. */
export async function previewBillingRun(
  until: string,
): Promise<BillingRunItem[]> {
  await simulateLoad();
  return nextInvoices(until);
}

/** Returns the invoices it issued. */
export async function runBilling(until: string): Promise<Invoice[]> {
  await simulateSave();
  const issued = nextInvoices(until).map((item): PlanInvoice => {
    const account = find(db.accounts, ({ id }) => id === item.accountId);
    return {
      ...item,
      kind: 'plan',
      id: `INV-${++db.lastInvoiceNumber}`,
      issued: today,
      due: addDays(today, 30),
      plan: account.plan,
      seats: account.seats,
      paymentMethod: account.paymentMethod,
      // Cards and direct debits are charged at once.
      status: account.paymentMethod === 'Bank transfer' ? 'Open' : 'Paid',
    };
  });
  db.invoices = [...[...issued].reverse(), ...db.invoices];
  for (const invoice of issued) logInvoiceEvent('invoice.issue', invoice);
  return issued;
}

export async function updateInvoice({
  id,
  action,
}: {
  id: string;
  action: InvoiceAction;
}): Promise<void> {
  await simulateSave();
  const before = find(db.invoices, (other) => other.id === id);
  const method = before.transferAt ? 'Bank transfer' : before.paymentMethod;
  const changes: Record<InvoiceAction, Partial<Invoice>> = {
    pay: { status: 'Paid', payment: { method, paidAt: currentTime() } },
    credit: { status: 'Credited' },
    remind: {},
  };
  const invoice = changeInvoice(id, changes[action]);
  logInvoiceEvent(`invoice.${action}`, invoice);
}

/** Changes part of an invoice, and returns the whole. */
export function changeInvoice(id: string, changes: Partial<Invoice>) {
  const invoice = find(db.invoices, (other) => other.id === id);
  const changed = { ...invoice, ...changes } as Invoice;
  db.invoices = db.invoices.map((other) =>
    other === invoice ? changed : other,
  );
  return changed;
}

/** Reminds of every invoice that is overdue. */
export async function sendReminders(): Promise<void> {
  await simulateSave();
  for (const invoice of db.invoices) {
    if (daysOverdue(invoice) > 0) logInvoiceEvent('invoice.remind', invoice);
  }
}

/** What is left to invoice for periods that start until a day. */
function nextInvoices(until: string): BillingRunItem[] {
  return db.accounts
    .filter(({ status }) => status !== 'Suspended')
    .map((account) => ({
      accountId: account.id,
      billedTo: account.name,
      periodStart: nextPeriodOf(account),
      amount: plans[account.plan].price * account.seats * 3,
    }))
    .filter(({ periodStart }) => periodStart <= until)
    .sort((a, b) => a.periodStart.localeCompare(b.periodStart));
}

function nextPeriodOf(account: Account) {
  const last = db.invoices
    .filter((invoice) => invoice.kind === 'plan')
    .filter(({ accountId }) => accountId === account.id)
    .reduce<PlanInvoice | undefined>(
      (latest, invoice) =>
        // Of two for one period, the newer one comes first.
        !latest || invoice.periodStart > latest.periodStart ? invoice : latest,
      undefined,
    );
  if (!last) return account.since;
  // A period that was credited is invoiced again.
  return last.status === 'Credited'
    ? last.periodStart
    : addMonths(last.periodStart, 3);
}

/** Adds something that was done with an invoice to the audit log. */
export const logInvoiceEvent = (
  event: EventCode,
  { id, billedTo, accountId }: Invoice,
  details?: { reason?: string; actor?: string },
) => logEvent(event, `${id}, ${billedTo}`, { accountId, ...details });

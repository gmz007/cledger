import { simulateLoad, simulateSave } from '../../shared/connection';
import { plans, type Account } from '../accounts/accounts';
import type { EventCode } from '../audit/events';
import {
  daysOverdue,
  type BillingRunItem,
  type Invoice,
  type InvoiceAction,
} from '../billing/invoices';
import { addDays, addMonths, today } from '../shared/dates';
import { db, find, logEvent, ofAccount } from './database';

export async function getInvoices(accountId?: string): Promise<Invoice[]> {
  await simulateLoad();
  return ofAccount(db.invoices, accountId);
}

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
  const issued = nextInvoices(until).map((item): Invoice => {
    const account = find(db.accounts, ({ id }) => id === item.accountId);
    return {
      ...item,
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

const newStatus: Record<InvoiceAction, Partial<Invoice>> = {
  pay: { status: 'Paid' },
  credit: { status: 'Credited' },
  remind: {},
};

export async function updateInvoice({
  id,
  action,
}: {
  id: string;
  action: InvoiceAction;
}): Promise<void> {
  await simulateSave();
  const invoice = find(db.invoices, (other) => other.id === id);
  db.invoices = db.invoices.map((other) =>
    other === invoice ? { ...invoice, ...newStatus[action] } : other,
  );
  logInvoiceEvent(`invoice.${action}`, invoice);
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
    .filter(({ accountId }) => accountId === account.id)
    .reduce<Invoice | undefined>(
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

const logInvoiceEvent = (
  event: EventCode,
  { id, billedTo, accountId }: Invoice,
) => logEvent(event, `${id}, ${billedTo}`, { accountId });

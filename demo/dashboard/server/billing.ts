import { route } from '../../shared/mockServer';
import { plans, type Account } from '../accounts/accounts';
import type { EventCode } from '../audit/events';
import {
  daysOverdue,
  type BillingRunItem,
  type Invoice,
} from '../billing/invoices';
import { addDays, addMonths, today } from '../shared/dates';
import { db, find, logEvent, ofAccount } from './database';

export const billingRoutes = [
  route('GET', '/invoices', ({ query }) => ofAccount(db.invoices, query)),
  route('POST', '/invoices/:id/pay', ({ id }) =>
    updateInvoice(id, { status: 'Paid' }, 'invoice.pay'),
  ),
  route('POST', '/invoices/:id/credit', ({ id }) =>
    updateInvoice(id, { status: 'Credited' }, 'invoice.credit'),
  ),
  route('POST', '/invoices/:id/remind', ({ id }) =>
    updateInvoice(id, {}, 'invoice.remind'),
  ),
  route('POST', '/reminders', () => {
    for (const invoice of db.invoices) {
      if (daysOverdue(invoice) > 0) logInvoiceEvent('invoice.remind', invoice);
    }
  }),

  route('GET', '/billing-runs/preview', ({ query }) =>
    nextInvoices(query.get('until') ?? today),
  ),
  route<{ until: string }>('POST', '/billing-runs', ({ body }) => {
    const issued = nextInvoices(body.until).map((item): Invoice => {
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
  }),
];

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

function updateInvoice(id: string, change: Partial<Invoice>, event: EventCode) {
  const invoice = find(db.invoices, (other) => other.id === id);
  db.invoices = db.invoices.map((other) =>
    other === invoice ? { ...invoice, ...change } : other,
  );
  logInvoiceEvent(event, invoice);
}

const logInvoiceEvent = (
  event: EventCode,
  { id, billedTo, accountId }: Invoice,
) => logEvent(event, `${id}, ${billedTo}`, { accountId });

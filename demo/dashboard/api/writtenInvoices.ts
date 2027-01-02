import { simulateLoad, simulateSave } from '../../shared/connection';
import { contactOf } from '../accounts/accounts';
import {
  canEdit,
  isIssued,
  priceOf,
  type WorkInvoice,
  type WrittenInvoice,
} from '../billing/invoices';
import { formatTime } from '../../shared/dates';
import { db, find } from '../data';
import { changeInvoice, logInvoiceEvent } from './billing';

/** An account that can be invoiced, and who gets the invoice. */
export interface InvoicedAccount {
  id: string;
  name: string;
  plan: string;
  paymentMethod: string;
  location: string;
  contact: { name: string; email: string };
}

export async function getInvoicedAccounts(): Promise<InvoicedAccount[]> {
  await simulateLoad();
  return db.accounts.map((account) => ({
    ...account,
    contact: contactOf(account),
  }));
}

/** Null when there is no such invoice, or when it can't be changed. */
export async function getWrittenInvoice(
  id: string,
): Promise<WorkInvoice | null> {
  await simulateLoad();
  const invoice = db.invoices.find((other) => other.id === id);
  return invoice && canEdit(invoice) ? invoice : null;
}

/** Without an ID it becomes a new draft. */
export async function saveInvoice({
  id,
  written,
}: {
  id?: string;
  written: WrittenInvoice;
}): Promise<WorkInvoice> {
  await simulateSave();
  const amount = written.items.reduce((sum, item) => sum + priceOf(item), 0);

  if (id) {
    const before = find(db.invoices, (other) => other.id === id);
    const invoice = changeInvoice(id, { ...written, amount }) as WorkInvoice;
    const isNewReference =
      before.kind === 'work' && before.reference !== written.reference;
    logInvoiceEvent('invoice.update', invoice, {
      reason:
        isNewReference && written.reference
          ? `Reference ${written.reference}`
          : undefined,
    });
    return invoice;
  }

  const account = find(db.accounts, (other) => other.id === written.accountId);
  const invoice: WorkInvoice = {
    ...written,
    kind: 'work',
    id: `INV-${++db.lastInvoiceNumber}`,
    billedTo: account.name,
    amount,
    paymentMethod: account.paymentMethod,
    status: 'Draft',
  };
  db.invoices = [invoice, ...db.invoices];
  logInvoiceEvent('invoice.create', invoice);
  return invoice;
}

/** Sends the invoice now, or later with a time such as 2026-09-01T09:00. */
export async function sendInvoice({
  id,
  email,
  sendAt,
}: {
  id: string;
  email: string;
  sendAt?: string;
}): Promise<void> {
  await simulateSave();
  const invoice = changeInvoice(id, {
    status: sendAt ? 'Scheduled' : 'Open',
    sendAt,
  });
  logInvoiceEvent(sendAt ? 'invoice.schedule' : 'invoice.send', invoice, {
    reason: sendAt ? `To ${email} on ${formatTime(sendAt)}` : `To ${email}`,
  });
}

/** Only for an invoice that the customer doesn't have yet. */
export async function deleteDraft(id: string): Promise<void> {
  await simulateSave();
  const invoice = find(db.invoices, (other) => other.id === id);
  if (isIssued(invoice)) throw new Error('The customer already has it.');
  db.invoices = db.invoices.filter((other) => other !== invoice);
  logInvoiceEvent('invoice.delete', invoice);
}

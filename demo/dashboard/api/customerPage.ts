import {
  FieldError,
  simulateLoad,
  simulateSave,
} from '../../shared/connection';
import { contactOf } from '../accounts/accounts';
import { isIssued, type Invoice } from '../billing/invoices';
import { formatTime } from '../../shared/dates';
import { currentTime, db, find, logEvent } from '../data';
import { changeInvoice, logInvoiceEvent } from './billing';
import { createTicket, newMessage } from './tickets';

/** What a customer sees of an invoice, on a page without a sign-in. */
export interface CustomerPage {
  invoice: Invoice;
  contact: { name: string; email: string };
  location: string;
  /** Not once the account is deleted, as its tickets are too. */
  canAsk: boolean;
  /** The last thing they asked, with the latest answer once there is one. */
  question?: { text: string; answer?: string };
}

/** Null when there is no such invoice, or when it hasn't been sent. */
export async function getCustomerPage(
  id: string,
): Promise<CustomerPage | null> {
  await simulateLoad();
  const found = db.invoices.find((invoice) => invoice.id === id);
  if (!found || !isIssued(found)) return null;

  const { account, contact } = customerOf(found);
  let invoice = found;
  if (!invoice.openedAt && invoice.status !== 'Credited') {
    invoice = changeInvoice(id, { openedAt: currentTime() });
    logInvoiceEvent('invoice.open', invoice, { actor: contact.name });
  }
  return {
    invoice,
    contact,
    location: account?.location ?? '',
    canAsk: account !== undefined,
    question: questionAbout(id),
  };
}

/** Adds to the ticket about the invoice if there is one, or else opens one. */
export async function askAboutInvoice({
  id,
  text,
}: {
  id: string;
  text: string;
}): Promise<void> {
  await simulateSave();
  const invoice = find(db.invoices, (other) => other.id === id);
  const { contact } = customerOf(invoice);
  const ticket = ticketAbout(id);
  if (!ticket) {
    createTicket(
      {
        accountId: invoice.accountId,
        subject: `Question about ${id}`,
        priority: 'Normal',
        text,
        invoiceId: id,
      },
      contact.name,
    );
    return;
  }

  db.tickets = db.tickets.map((other) =>
    other === ticket
      ? {
          ...ticket,
          status: 'Open',
          updated: formatTime(currentTime()),
          messages: [...ticket.messages, newMessage(text, contact.name)],
        }
      : other,
  );
  logEvent('ticket.update', `${ticket.id}, asked again`, {
    accountId: ticket.accountId,
    actor: contact.name,
  });
}

/** The number of a card that the bank turns down, to see what happens then. */
export const declinedCard = '4000000000000002';

export async function payByCard({
  id,
  cardNumber,
  savesCard,
}: {
  id: string;
  cardNumber: string;
  /** Charges the next invoices of the account to this card. */
  savesCard: boolean;
}): Promise<void> {
  await simulateSave();
  if (cardNumber === declinedCard) {
    throw new FieldError('cardNumber', 'The bank declined this card.');
  }
  const method = `Card ending ${cardNumber.slice(-4)}`;
  const invoice = changeInvoice(id, {
    status: 'Paid',
    payment: { method, paidAt: currentTime() },
  });
  const actor = customerOf(invoice).contact.name;
  logInvoiceEvent('invoice.pay', invoice, { actor, reason: method });

  if (!savesCard) return;
  const { accountId, billedTo } = invoice;
  db.accounts = db.accounts.map((account) =>
    account.id === accountId ? { ...account, paymentMethod: 'Card' } : account,
  );
  logEvent('account.update', `${billedTo}, pays by card`, { accountId, actor });
}

/** Tells Meridian that a bank transfer is on its way. */
export async function announceTransfer(id: string): Promise<void> {
  await simulateSave();
  const invoice = changeInvoice(id, { transferAt: currentTime() });
  logInvoiceEvent('invoice.transfer', invoice, {
    actor: customerOf(invoice).contact.name,
  });
}

/** An invoice outlives its account, which may have been deleted. */
function customerOf({ accountId, billedTo }: Invoice) {
  const account = db.accounts.find(({ id }) => id === accountId);
  const contact = account ? contactOf(account) : { name: '', email: '' };
  return { account, contact: { ...contact, name: contact.name || billedTo } };
}

const ticketAbout = (id: string) =>
  db.tickets.find(({ invoiceId }) => invoiceId === id);

function questionAbout(id: string) {
  const messages = ticketAbout(id)?.messages ?? [];
  const authors = messages.map(({ author }) => author);
  // The customer wrote the first one.
  const last = authors.lastIndexOf(authors[0]!);
  const question = messages[last];
  const answers = messages.slice(last + 1);
  return question && { text: question.text, answer: answers.at(-1)?.text };
}

import type { InvoicedAccount } from '../api/writtenInvoices';
import { addDays } from '../../shared/dates';
import { today } from '../shared/today';
import type { InvoiceItem, WorkInvoice, WrittenInvoice } from './invoices';

/** An invoice while someone writes it. */
export interface InvoiceForm extends Omit<
  WrittenInvoice,
  'accountId' | 'items'
> {
  accountId: string | null;
  items: ItemFields[];
}

export interface ItemFields {
  /** Only tells the rows apart. */
  id: string;
  work: string;
  quantity: string;
  price: string;
}

export const emptyItem = (): ItemFields => ({
  id: crypto.randomUUID(),
  work: '',
  quantity: '1',
  price: '',
});

export const emptyForm = (): InvoiceForm => ({
  accountId: null,
  issued: today,
  due: addDays(today, 30),
  items: [emptyItem()],
  reference: '',
  note: 'Pay by card or bank transfer from the link in the email.\nQuestions are welcome on the same page.',
  attachments: [],
  remindsBefore: true,
});

export function formOf(invoice: WorkInvoice): InvoiceForm {
  const { accountId, issued, due, reference, note } = invoice;
  const { attachments, remindsBefore } = invoice;
  return {
    accountId,
    issued,
    due,
    reference,
    note,
    attachments,
    remindsBefore,
    items: invoice.items.map(({ work, quantity, price }) => ({
      ...emptyItem(),
      work,
      quantity: String(quantity),
      price: String(price),
    })),
  };
}

/** Takes what isn't a number yet as 0, for the preview. */
export const toItem = ({ work, quantity, price }: ItemFields): InvoiceItem => ({
  work: work.trim(),
  quantity: Number(quantity) || 0,
  price: Number(price) || 0,
});

export const itemErrors = {
  work: ({ work }: ItemFields) =>
    work.trim() === '' && 'Say what the work was.',
  quantity: ({ quantity }: ItemFields) =>
    !/^[1-9]\d{0,4}$/.test(quantity) && 'Enter a whole number from 1.',
  price: ({ price }: ItemFields) =>
    !/^\d{1,7}$/.test(price) &&
    'Give a price in whole dollars, or 0 if it’s free.',
};

/** What is wrong with the rest of the form. */
export const formErrors = ({ accountId, issued, due, items }: InvoiceForm) => ({
  account: accountId === null && 'Choose who it is for.',
  due: due < issued && 'This is before the date of the invoice.',
  items: items.length === 0 && 'Add at least one item.',
});

export const hasErrors = (form: InvoiceForm) =>
  Object.values(formErrors(form)).some(Boolean) ||
  form.items.some((item) =>
    Object.values(itemErrors).some((errorOf) => errorOf(item)),
  );

/** What the preview says about the customer, whose account may be deleted. */
export const addressOf = (account?: InvoicedAccount, billedTo = '') => ({
  contactName: account?.contact.name ?? '',
  billedTo: account?.name ?? billedTo,
  location: account?.location ?? '',
});

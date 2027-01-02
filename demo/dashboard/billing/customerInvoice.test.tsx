import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { setConnection } from '../../shared/connection';
import { deleteAccount } from '../api/accounts';
import {
  expectAccessible,
  renderDashboard,
  startFresh,
} from '../renderDashboard';

startFresh();

const click = (name: string | RegExp) =>
  userEvent.click(page.getByRole('button', { name, exact: true }));

const open = (path: string) => {
  window.location.hash = `#/${path}`;
};

const idInAddress = () => /INV-\d+/.exec(window.location.hash)?.[0];

async function chooseAccount(name: string) {
  const account = page.getByRole('combobox', { name: /^Account/ });
  await userEvent.fill(account, name);
  await userEvent.click(page.getByRole('option', { name: new RegExp(name) }));
}

/** Writes an invoice of $980 for Ridgeway Ports, and goes on to its email. */
async function writeInvoice() {
  await renderDashboard('billing/new');
  await chooseAccount('Ridgeway Ports');
  await userEvent.fill(
    page.getByRole('textbox', { name: /^Work/ }),
    'Training',
  );
  await userEvent.fill(page.getByRole('textbox', { name: /^Number/ }), '2');
  await userEvent.fill(page.getByRole('textbox', { name: /^Price/ }), '490');
}

async function sendInvoice() {
  await writeInvoice();
  await click('Continue to email');
  await expect
    .element(page.getByRole('textbox', { name: /^To/ }))
    .toBeVisible();
  await click('Send now');
  await expect
    .element(page.getByRole('dialog', { name: 'Ridgeway Ports' }))
    .toBeVisible();
  return idInAddress()!;
}

async function fillCard(number: string) {
  await userEvent.fill(
    page.getByRole('textbox', { name: 'Card number' }),
    number,
  );
  await userEvent.fill(page.getByRole('textbox', { name: 'Expires' }), '04/29');
  await userEvent.fill(
    page.getByRole('textbox', { name: 'Security code' }),
    '123',
  );
}

test('goes from writing an invoice to a question, an answer and a payment', async () => {
  const id = await sendInvoice();

  open(`invoice/${id}`);
  await expect
    .element(page.getByRole('heading', { name: 'Your invoice from Meridian' }))
    .toBeVisible();
  await expect.element(page.getByText('Ridgeway Ports')).toBeVisible();
  await expectAccessible(document.body);

  await click('Ask a question');
  await userEvent.fill(
    page.getByRole('textbox', { name: /^Your question/ }),
    'Can you add PO-7714?',
  );
  await click('Send question');
  await expect
    .element(page.getByText('Meridian has your question'))
    .toBeVisible();

  // It is a ticket now, which leads back to the invoice.
  open('support');
  await userEvent.click(
    page.getByRole('row', { name: new RegExp(`Question about ${id}`) }),
  );
  await expect
    .element(page.getByText(`Asked on the page of ${id}`))
    .toBeVisible();
  await click('Reply');
  const reply = page.getByRole('textbox', { name: /^Reply/ });
  // The customer sees the latest one.
  for (const text of ['I will look into it.', 'It is on there now.']) {
    await userEvent.fill(reply, text);
    await click('Send reply');
    await expect.element(reply).toHaveValue('');
  }

  open(`billing/${id}/edit`);
  await userEvent.fill(
    page.getByRole('textbox', { name: 'Customer’s reference' }),
    'PO-7714',
  );
  await click('Update invoice');
  await expect
    .element(page.getByText(`${id} updated`).first())
    .toBeInTheDocument();

  open(`invoice/${id}`);
  await expect.element(page.getByText('It is on there now.')).toBeVisible();
  await expect.element(page.getByText('PO-7714')).toBeVisible();

  await click('Pay $980');
  await expect
    .element(page.getByRole('heading', { name: `Pay ${id}` }))
    .toBeVisible();
  await expectAccessible(document.body);
  await fillCard('1234 5678 1234 4242');
  await click('Pay $980');
  await expect
    .element(
      page.getByRole('heading', { name: 'Thank you, this invoice is paid' }),
    )
    .toBeVisible();
  await expectAccessible(document.body);

  open(`billing/${id}`);
  const drawer = page.getByRole('dialog', { name: 'Ridgeway Ports' });
  await expect
    .element(drawer.getByText('Card ending 4242').first())
    .toBeVisible();
  await userEvent.click(drawer.getByRole('tab', { name: 'Activity' }));
  await expect.element(drawer.getByText('Payment recorded')).toBeVisible();
  await expect
    .element(drawer.getByRole('link', { name: /^TKT-/ }).first())
    .toBeVisible();
  await expectAccessible(document.body);
});

test('says what is missing, and keeps what was written', async () => {
  const screen = await renderDashboard('billing/new');
  await click('Continue to email');
  await expect.element(page.getByText('Choose who it is for.')).toBeVisible();
  await expect.element(page.getByText('Say what the work was.')).toBeVisible();
  await expect
    .element(page.getByRole('combobox', { name: /^Account/ }))
    .toHaveFocus();
  await expectAccessible(screen.container);

  await userEvent.fill(
    page.getByRole('textbox', { name: /^Work/ }),
    'Training',
  );
  open('billing');
  await expect
    .element(page.getByRole('button', { name: 'Run billing' }))
    .toBeVisible();
  open('billing/new');
  await expect
    .element(page.getByRole('textbox', { name: /^Work/ }))
    .toHaveValue('Training');

  await click('Discard');
  await userEvent.click(
    page.getByRole('alertdialog').getByRole('button', { name: 'Discard' }),
  );
  await expect
    .element(page.getByRole('button', { name: 'New invoice' }))
    .toBeVisible();
  open('billing/new');
  await expect
    .element(page.getByRole('textbox', { name: /^Work/ }))
    .toHaveValue('');
});

test('forgets what was written once it is saved, also after leaving', async () => {
  await writeInvoice();
  setConnection('normal');
  await click('Save draft');
  open('billing');
  await expect
    .element(page.getByRole('link', { name: 'INV-24170' }))
    .toBeVisible();
  open('billing/new');
  await expect
    .element(page.getByRole('textbox', { name: /^Work/ }))
    .toHaveValue('');
});

test('keeps a draft from the customer, and can delete it', async () => {
  await writeInvoice();
  await click('Save draft');
  await expect
    .element(page.getByRole('dialog', { name: 'Ridgeway Ports' }))
    .toBeVisible();
  const id = idInAddress()!;

  open(`invoice/${id}`);
  await expect.element(page.getByText('This link doesn’t work')).toBeVisible();

  open(`billing/${id}`);
  await click('Delete draft');
  await userEvent.click(
    page.getByRole('alertdialog').getByRole('button', { name: 'Delete draft' }),
  );
  await expect
    .element(page.getByText(`${id} deleted`).first())
    .toBeInTheDocument();
  await expect.element(page.getByText(/doesn’t exist/)).not.toBeInTheDocument();
});

test('keeps the name on a draft when its account is deleted', async () => {
  await writeInvoice();
  await click('Save draft');
  await expect
    .element(page.getByRole('dialog', { name: 'Ridgeway Ports' }))
    .toBeVisible();
  const id = idInAddress()!;
  await deleteAccount('ACC-4690');

  open(`billing/${id}/edit`);
  await expect
    .element(page.getByRole('combobox', { name: /^Account/ }))
    .toHaveValue('Ridgeway Ports');
  await expect
    .element(page.getByRole('article').getByText('Ridgeway Ports'))
    .toBeVisible();
});

test('sends an invoice later', async () => {
  await writeInvoice();
  await click('Continue to email');
  await userEvent.click(page.getByRole('radio', { name: 'Later' }));
  await click('Schedule');
  const drawer = page.getByRole('dialog', { name: 'Ridgeway Ports' });
  await expect.element(drawer.getByText('Scheduled')).toBeVisible();
  await expect
    .element(drawer.getByRole('button', { name: 'Change sending' }))
    .toBeVisible();

  const id = idInAddress()!;
  open(`billing/${id}/edit`);
  await userEvent.fill(
    page.getByRole('textbox', { name: /^Work/ }),
    'More training',
  );
  await click('Save changes');
  await expect
    .element(page.getByText(`${id} updated`).first())
    .toBeInTheDocument();
  await expect.element(drawer.getByText('Scheduled')).toBeVisible();
});

test('keeps the invoice open when the card is declined, and takes a transfer', async () => {
  const id = await sendInvoice();
  open(`invoice/${id}/pay`);
  await fillCard('4000 0000 0000 0002');
  await click('Pay $980');
  await expect
    .element(page.getByText('The bank declined this card.'))
    .toBeVisible();
  await expect
    .element(page.getByRole('textbox', { name: 'Card number' }))
    .toHaveFocus();
  await expectAccessible(document.body);

  await userEvent.click(page.getByRole('radio', { name: 'Bank transfer' }));
  await click('I’ve sent the transfer');
  await expect
    .element(page.getByText('Thank you, your transfer is on its way'))
    .toBeVisible();

  open(`billing/${id}`);
  await expect
    .element(page.getByText('A bank transfer is on its way'))
    .toBeVisible();
  await click('Record payment');
  await expect
    .element(page.getByRole('dialog', { name: 'Ridgeway Ports' }))
    .not.toBeInTheDocument();
  open(`invoice/${id}`);
  await expect
    .element(
      page.getByRole('heading', { name: 'Thank you, this invoice is paid' }),
    )
    .toBeVisible();
  await expect.element(page.getByText(/^Bank transfer, /)).toBeVisible();
});

test('keeps what is written in two invoices apart', async () => {
  const id = await sendInvoice();
  const work = page.getByRole('textbox', { name: /^Work/ });
  open(`billing/${id}/edit`);
  await userEvent.fill(work, 'More training');
  open('billing/new');
  await expect.element(work).toHaveValue('');
  await userEvent.fill(work, 'Setup');
  open(`billing/${id}/edit`);
  await expect.element(work).toHaveValue('More training');
});

test('tells a customer that a link is wrong', async () => {
  await renderDashboard('invoice/INV-1');
  await expect.element(page.getByText('This link doesn’t work')).toBeVisible();
  await expectAccessible(document.body);
});

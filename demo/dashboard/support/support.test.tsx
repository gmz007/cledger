import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import {
  expectAccessible,
  renderDashboard,
  startFresh,
} from '../renderDashboard';

startFresh();

test('assigns a new ticket by the plan of the account', async () => {
  const screen = await renderDashboard('support');
  await userEvent.click(screen.getByRole('button', { name: 'New ticket' }));
  const dialog = page.getByRole('dialog', { name: 'New ticket' });
  const create = dialog.getByRole('button', { name: 'Create ticket' });
  await userEvent.click(create);
  await expect
    .element(dialog.getByText('Choose the account it is about.'))
    .toBeVisible();
  await expectAccessible(page.getByRole('dialog').element());

  await userEvent.fill(
    dialog.getByRole('combobox', { name: /^Account/ }),
    'hall',
  );
  await userEvent.click(page.getByRole('option', { name: /Halliwell/ }));
  await userEvent.fill(
    dialog.getByRole('textbox', { name: /^Subject/ }),
    'Trucks missing from the list',
  );
  await userEvent.fill(
    dialog.getByRole('textbox', { name: /^Description/ }),
    'Nine trucks are gone since this morning.',
  );
  await userEvent.click(create);
  await userEvent.click(page.getByRole('button', { name: 'Open ticket' }));

  const ticket = page.getByRole('dialog', { name: /^Trucks missing/ });
  await expect
    .element(ticket.getByRole('combobox', { name: 'Assignee' }))
    .toMatchTextContent('M. Tan');
  await expect
    .element(ticket.getByRole('link', { name: 'TKT-20871' }))
    .toBeVisible();
});

test('keeps the history of a ticket', async () => {
  await renderDashboard('support/TKT-20858');
  const ticket = page.getByRole('dialog', { name: /^SCIM/ });
  await userEvent.click(ticket.getByRole('combobox', { name: 'Priority' }));
  await userEvent.click(page.getByRole('option', { name: 'Urgent' }));
  await userEvent.click(ticket.getByRole('tab', { name: 'History' }));
  await expect
    .element(ticket.getByText('Ticket updated · set to urgent priority'))
    .toBeVisible();
  await expect.element(ticket.getByText('Ticket opened')).toBeVisible();
  await expectAccessible(page.getByRole('dialog').element());
});

test('applies new rules to the tickets that nobody has', async () => {
  const screen = await renderDashboard('support');
  await userEvent.click(
    screen.getByRole('button', { name: 'Assignment rules' }),
  );
  await userEvent.click(
    page.getByRole('combobox', { name: 'Accounts on Standard' }),
  );
  await userEvent.click(page.getByRole('option', { name: 'P. Raman' }));
  await userEvent.click(page.getByRole('checkbox', { name: /^Also assign/ }));
  await expectAccessible(page.getByRole('dialog').element());
  await userEvent.click(page.getByRole('button', { name: 'Save rules' }));
  await expect
    .element(page.getByText('3 tickets assigned.').first())
    .toBeInTheDocument();
});

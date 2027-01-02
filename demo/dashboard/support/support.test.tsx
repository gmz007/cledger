import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { setConnection } from '../../shared/connection';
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

test('shortens the time of a change in the list, and not in the ticket', async () => {
  const screen = await renderDashboard('support');
  const row = (id: RegExp) => screen.getByRole('row', { name: id });
  await expect
    .element(row(/TKT-20871/).getByRole('cell', { name: '11:47' }))
    .toBeInTheDocument();
  await expect
    .element(row(/TKT-20864/).getByRole('cell', { name: '30 Aug' }))
    .toBeInTheDocument();

  await userEvent.click(
    row(/TKT-20871/).getByRole('button', { name: /^SAML/ }),
  );
  await expect
    .element(page.getByRole('dialog').getByText('31 Aug 2026 · 11:47').first())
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

test('keeps a ticket that couldn’t be created in the form', async () => {
  const screen = await renderDashboard('support');
  await expect
    .element(screen.getByRole('button', { name: /^SCIM/ }))
    .toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'New ticket' }));
  const dialog = page.getByRole('dialog', { name: 'New ticket' });
  const subject = dialog.getByRole('textbox', { name: /^Subject/ });
  await userEvent.fill(
    dialog.getByRole('combobox', { name: /^Account/ }),
    'calder',
  );
  await userEvent.click(page.getByRole('option', { name: /Calder/ }));
  await userEvent.fill(subject, 'Wrong address on the invoice');
  await userEvent.fill(
    dialog.getByRole('textbox', { name: /^Description/ }),
    'We moved in July.',
  );

  setConnection('failing');
  const create = dialog.getByRole('button', { name: 'Create ticket' });
  await userEvent.click(create);
  await expect
    .element(page.getByText('The change wasn’t saved').first())
    .toBeInTheDocument();
  await expect.element(subject).toHaveValue('Wrong address on the invoice');

  setConnection('instant');
  await userEvent.click(create);
  await expect
    .element(screen.getByRole('button', { name: /^Wrong address/ }))
    .toBeVisible();
});

test('offers to load the assignment rules again', async () => {
  const screen = await renderDashboard('support');
  const open = screen.getByRole('button', { name: 'Assignment rules' });
  await expect.element(open).toBeEnabled();
  await expect
    .element(screen.getByRole('button', { name: /^SCIM/ }))
    .toBeVisible();

  setConnection('failing');
  await userEvent.click(open);
  await expect.element(page.getByText('Couldn’t load the rules')).toBeVisible();
  await expect
    .element(page.getByRole('button', { name: 'Save rules' }))
    .toBeDisabled();

  setConnection('instant');
  await userEvent.click(page.getByRole('button', { name: 'Try again' }));
  await expect
    .element(page.getByRole('combobox', { name: 'Urgent tickets' }))
    .toBeVisible();
});

test('links the records of a ticket only to those who can open them', async () => {
  const screen = await renderDashboard('support/TKT-20867');
  const ticket = page.getByRole('dialog', { name: /^Card declined/ });
  await expect
    .element(ticket.getByRole('link', { name: 'INV-24141' }))
    .toBeVisible();
  await userEvent.keyboard('{Escape}');

  await userEvent.click(screen.getByRole('button', { name: /A\. Whitfield/ }));
  await userEvent.click(page.getByRole('menuitem', { name: 'Sign out' }));
  await userEvent.fill(
    screen.getByRole('textbox', { name: /Work email/ }),
    'k.mensah@meridian.example',
  );
  await userEvent.click(screen.getByRole('button', { name: /Okta/ }));
  await userEvent.click(screen.getByRole('link', { name: 'Support queue' }));
  await userEvent.click(screen.getByRole('button', { name: /^Card declined/ }));

  // Engineering opens neither accounts nor billing.
  await expect.element(ticket.getByText('INV-24141')).toBeVisible();
  await expect.element(ticket.getByRole('link')).not.toBeInTheDocument();
  await expectAccessible(page.getByRole('dialog').element());
});

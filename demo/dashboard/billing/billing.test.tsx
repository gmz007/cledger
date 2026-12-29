import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import {
  expectAccessible,
  renderDashboard,
  startFresh,
} from '../renderDashboard';

startFresh();

test('issues the next invoices, and a new one for a credited period', async () => {
  const screen = await renderDashboard('billing');
  const run = screen.getByRole('button', { name: 'Run billing' });
  await userEvent.click(run);
  const invoices = page.getByRole('table', { name: 'Invoices to issue' });
  await expect
    .element(invoices.getByRole('row', { name: /Brightwater Utilities/ }))
    .toMatchTextContent('28 Jul 2026');
  await expect
    .element(invoices.getByRole('row', { name: /Waypoint Insurance/ }))
    .not.toBeInTheDocument();
  await expectAccessible(document.body);

  await userEvent.click(page.getByRole('button', { name: /^Issue \d/ }));
  await expect
    .element(page.getByText('Billing run completed').first())
    .toBeInTheDocument();
  await expect
    .element(page.getByText(/^[1-9]\d* invoices? issued for/).first())
    .toBeInTheDocument();

  // Everything until that day is invoiced now.
  await userEvent.click(run);
  await expect.element(page.getByText(/^Nothing to invoice/)).toBeVisible();
});

test('reminds every customer who is late', async () => {
  const screen = await renderDashboard('billing');
  await userEvent.click(screen.getByRole('button', { name: 'Remind all' }));
  await userEvent.click(page.getByRole('button', { name: 'Send reminders' }));
  await expect.element(page.getByRole('alertdialog')).not.toBeInTheDocument();
  await expect
    .element(page.getByText(/^\d reminders sent$/).first())
    .toBeInTheDocument();
  await expectAccessible(screen.container);
});

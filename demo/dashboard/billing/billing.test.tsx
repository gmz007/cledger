import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { setConnection } from '../../shared/loadAndChange';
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

test('issues nothing when a billing run fails, and can run it again', async () => {
  const screen = await renderDashboard('billing');
  await userEvent.click(screen.getByRole('button', { name: 'Run billing' }));
  const issue = page.getByRole('button', { name: /^Issue \d/ });
  await expect.element(issue).toBeVisible();
  const label = issue.element().textContent;

  setConnection('failing');
  await userEvent.click(issue);
  await expect
    .element(page.getByText('The change wasn’t saved').first())
    .toBeInTheDocument();
  await expect.element(issue).toMatchTextContent(label!);

  setConnection('instant');
  await userEvent.click(issue);
  await expect
    .element(page.getByText('Billing run completed').first())
    .toBeInTheDocument();
});

test('sends no reminders when they are called off', async () => {
  const screen = await renderDashboard('billing');
  const remind = screen.getByRole('button', { name: 'Remind all' });
  await expect.element(remind).toBeEnabled();
  remind.element().focus();
  await userEvent.keyboard('{Enter}');
  const dialog = page.getByRole('alertdialog', { name: 'Remind all' });
  await expect.element(dialog).toBeVisible();
  await expectAccessible(dialog.element());
  await userEvent.keyboard('{Escape}');
  await expect.element(dialog).not.toBeInTheDocument();
  await expect.element(remind).toHaveFocus();
  await expect
    .element(page.getByText(/reminders sent$/))
    .not.toBeInTheDocument();
});

import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { regionOf } from '../accounts/regions';
import {
  expectAccessible,
  renderDashboard,
  startFresh,
} from '../renderDashboard';
import { initialAccounts } from '../server/data/accounts';
import { toCsv } from '../shared/ExportButton';

startFresh();

test('knows the region of every account', () => {
  expect(initialAccounts.filter((account) => !regionOf(account))).toEqual([]);
});

test('quotes the values that would break a CSV file', () => {
  const rows = [{ name: 'Calder "C&V", Voss', seats: 12 }];
  const csv = toCsv(rows, [
    { title: 'Account', valueOf: ({ name }) => name },
    { title: 'Seats', valueOf: ({ seats }) => seats },
    { title: 'Note', valueOf: () => null },
  ]);
  expect(csv).toBe('Account,Seats,Note\r\n"Calder ""C&V"", Voss",12,');
});

test('saves the filters as a view, and deletes it', async () => {
  const screen = await renderDashboard('accounts');
  await userEvent.click(screen.getByRole('combobox', { name: 'Region' }));
  await userEvent.click(page.getByRole('option', { name: 'Asia Pacific' }));
  await expect
    .element(screen.getByRole('link', { name: 'Halliwell Freight' }))
    .not.toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: /^Saved views/ }));
  await userEvent.click(page.getByRole('menuitem', { name: 'Save this view' }));
  const name = page.getByRole('textbox', { name: /^Name/ });
  const save = page.getByRole('button', { name: 'Save view' });
  await userEvent.fill(name, 'Renewals due');
  await userEvent.click(save);
  await expect
    .element(page.getByText('Another view has this name.'))
    .toBeVisible();
  await userEvent.fill(name, 'Down under');
  await userEvent.click(save);

  await userEvent.click(screen.getByRole('button', { name: /^Down under/ }));
  await userEvent.click(page.getByRole('menuitem', { name: 'Renewals due' }));
  await expect
    .element(screen.getByRole('link', { name: 'Halliwell Freight' }))
    .toBeVisible();
  await expectAccessible(screen.container);

  await userEvent.click(screen.getByRole('button', { name: /^Renewals due/ }));
  await userEvent.click(page.getByRole('menuitem', { name: 'Down under' }));
  await userEvent.click(screen.getByRole('button', { name: /^Down under/ }));
  await userEvent.click(
    page.getByRole('menuitem', { name: 'Delete view Down under' }),
  );
  await expect
    .element(screen.getByRole('button', { name: /^Saved views/ }))
    .toBeVisible();
});

test('shows and exports only the events of a period', async () => {
  const screen = await renderDashboard('audit');
  await userEvent.click(screen.getByRole('combobox', { name: 'From' }));
  const day = page.getByRole('gridcell', { name: 'Saturday 29 August 2026' });
  await userEvent.click(day);
  await userEvent.click(day);

  await expect
    .element(screen.getByRole('row', { name: /Reporting bot/ }))
    .toBeVisible();
  await expect
    .element(screen.getByRole('row', { name: /31 Aug 2026/ }))
    .not.toBeInTheDocument();
  await expectAccessible(screen.container);

  await userEvent.click(screen.getByRole('button', { name: 'Export CSV' }));
  await expect
    .element(page.getByText('audit-log-2026-08-31.csv').first())
    .toBeInTheDocument();
});

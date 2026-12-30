import { expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { setConnection } from '../../shared/connection';
import { regionOf } from '../accounts/regions';
import {
  expectAccessible,
  renderDashboard,
  startFresh,
} from '../renderDashboard';
import { initialAccounts } from '../accounts/sampleAccounts';
import { initialInvoices } from '../billing/sampleInvoices';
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

test('exports a text that starts like a formula as text', () => {
  const rows = [{ name: '=1+2', change: -5 }];
  const csv = toCsv(rows, [
    { title: 'Account', valueOf: ({ name }) => name },
    { title: 'Change', valueOf: ({ change }) => change },
  ]);
  expect(csv).toBe("Account,Change\r\n'=1+2,-5");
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

test('exports the rows that match the search, and nothing without any', async () => {
  const createUrl = vi.spyOn(URL, 'createObjectURL');
  const screen = await renderDashboard('accounts');
  const search = screen.getByRole('searchbox', { name: 'Search accounts' });
  const exportRows = screen.getByRole('button', { name: 'Export CSV' });
  await userEvent.fill(search, 'halliwell');
  await expect.element(screen.getByText('Showing 1–1 of 1')).toBeVisible();
  await userEvent.click(exportRows);

  const file = createUrl.mock.calls[0]![0] as Blob;
  createUrl.mockRestore();
  const [titles, ...rows] = (await file.text()).split('\r\n');
  expect(titles).toContain('Yearly revenue (USD)');
  expect(rows).toHaveLength(1);
  expect(rows[0]).toContain('Halliwell Freight');

  await userEvent.fill(search, 'nobody at all');
  await expect
    .element(screen.getByText('No accounts match these filters'))
    .toBeVisible();
  await expect.element(exportRows).toBeDisabled();
});

test('offers a list only its own views', async () => {
  const screen = await renderDashboard('support');
  const normal = screen.getByRole('button', { name: /^SCIM/ });
  await expect.element(normal).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: /^Saved views/ }));
  await expect
    .element(page.getByRole('menuitem', { name: 'Urgent' }))
    .toBeVisible();
  await expect
    .element(page.getByRole('menuitem', { name: 'Renewals due' }))
    .not.toBeInTheDocument();

  await userEvent.click(page.getByRole('menuitem', { name: 'Urgent' }));
  await expect
    .element(screen.getByRole('combobox', { name: 'Priority' }))
    .toMatchTextContent('Urgent');
  await expect.element(normal).not.toBeInTheDocument();
});

test('keeps the name of a view that couldn’t be saved', async () => {
  const screen = await renderDashboard('support');
  await userEvent.fill(screen.getByRole('searchbox'), 'invoice');
  await userEvent.click(screen.getByRole('button', { name: /^Saved views/ }));
  await userEvent.click(page.getByRole('menuitem', { name: 'Save this view' }));
  const name = page.getByRole('textbox', { name: /^Name/ });
  await expect.element(name).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect
    .element(page.getByText('Enter a name for the view.'))
    .toBeVisible();

  setConnection('failing');
  await userEvent.fill(name, 'Invoices');
  await userEvent.keyboard('{Enter}');
  await expect
    .element(page.getByText('The change wasn’t saved').first())
    .toBeInTheDocument();
  await expect.element(name).toHaveValue('Invoices');

  setConnection('instant');
  await userEvent.click(page.getByRole('button', { name: 'Save view' }));
  await expect
    .element(screen.getByRole('button', { name: /^Invoices/ }))
    .toBeVisible();
});

test('shows only the invoices issued in a period', async () => {
  const screen = await renderDashboard('billing');
  await userEvent.click(screen.getByRole('combobox', { name: 'From' }));
  await userEvent.click(
    page.getByRole('gridcell', { name: 'Saturday 1 August 2026' }),
  );
  await userEvent.click(
    page.getByRole('gridcell', { name: 'Monday 31 August 2026' }),
  );
  const inAugust = initialInvoices.filter(({ issued }) =>
    issued.startsWith('2026-08'),
  );
  await expect
    .element(
      screen.getByText(new RegExp(`^Showing 1–.* of ${inAugust.length}$`)),
    )
    .toBeVisible();
});

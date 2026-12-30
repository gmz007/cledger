import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { setConnection } from '../../shared/connection';
import { searchAccounts } from '../api/accounts';
import { db } from '../data';
import {
  expectAccessible,
  renderDashboard,
  startFresh,
} from '../renderDashboard';

startFresh();

const request = {
  filters: { query: '', status: 'all', owner: 'all', region: 'all' },
  sort: null,
  page: 1,
  pageSize: 10,
};

test('filters and sorts all records before it cuts out a page', async () => {
  const seats = db.accounts.map((account) => account.seats);
  const fromMost = seats.sort((a, b) => b - a);
  const second = await searchAccounts({
    ...request,
    page: 2,
    sort: { key: 'seats', direction: 'descending' },
  });
  expect(second.rows.map((account) => account.seats)).toEqual(
    fromMost.slice(10, 20),
  );
  expect(second.total).toBe(db.accounts.length);

  const filtered = await searchAccounts({
    ...request,
    filters: { ...request.filters, status: 'Suspended' },
  });
  const suspended = db.accounts.filter(({ status }) => status === 'Suspended');
  expect(filtered.total).toBe(suspended.length);

  const gone = await searchAccounts({ ...request, page: 99 });
  expect(gone).toEqual({ rows: [], total: db.accounts.length });
});

test('changes selected rows of several pages at once', async () => {
  const screen = await renderDashboard('accounts');
  const [first] = db.accounts;
  const eleventh = db.accounts[10]!;
  await userEvent.click(
    screen.getByRole('checkbox', { name: `Select row ${first!.id}` }),
  );
  await userEvent.click(
    screen.getByRole('button', { name: 'Page 2', exact: true }),
  );
  await userEvent.click(
    screen.getByRole('checkbox', { name: `Select row ${eleventh.id}` }),
  );
  await expect.element(screen.getByText('2 selected')).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: /^Reassign/ }));
  await userEvent.click(page.getByRole('menuitem', { name: 'M. Coyle' }));
  await expect
    .element(page.getByText('2 accounts reassigned to M. Coyle').first())
    .toBeInTheDocument();
  expect(db.accounts[0]!.owner).toBe('M. Coyle');
  expect(db.accounts[10]!.owner).toBe('M. Coyle');
});

test('leaves out selected rows that no longer match the filters', async () => {
  const screen = await renderDashboard('support');
  await userEvent.click(
    screen.getByRole('checkbox', { name: 'Select all rows' }),
  );
  await expect.element(screen.getByText('10 selected')).toBeVisible();

  await userEvent.click(
    screen.getByRole('button', { name: 'Close', exact: true }),
  );
  await expect.element(screen.getByText('0 selected')).toBeVisible();
});

test('shows that a page failed, and loads it again', async () => {
  const screen = await renderDashboard('audit');
  const next = screen.getByRole('button', { name: 'Next' });
  await expect.element(next).toBeEnabled();
  setConnection('failing');
  await userEvent.click(next);
  await expect
    .element(screen.getByText('Couldn’t load this page'))
    .toBeVisible();
  await expect.element(screen.getByText(/^Showing 16–30 of/)).toBeVisible();
  await expectAccessible(screen.container);

  setConnection('instant');
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  await expect
    .element(screen.getByText('Couldn’t load this page'))
    .not.toBeInTheDocument();
  await expect.element(screen.getByRole('row').nth(15)).toBeVisible();
});

test('says so when an export fails', async () => {
  const screen = await renderDashboard('usage');
  const exportRows = screen.getByRole('button', { name: 'Export CSV' });
  await expect.element(exportRows).toBeEnabled();
  setConnection('failing');
  await userEvent.click(exportRows);
  await expect
    .element(page.getByText('Nothing was exported').first())
    .toBeInTheDocument();
  await expect.element(exportRows).toBeEnabled();
});

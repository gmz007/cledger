import { beforeEach, afterEach, expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { ToastProvider } from 'cledger';
import { expectAccessible as checkAccessible } from '../../src/test/accessibility';
import { setConnection } from '../shared/mockServer';
import { Dashboard } from './Dashboard';
import { hrefOf, type ScreenId } from './screens';
import { initialAccounts } from './server/data/accounts';
import { initialEvents } from './server/data/events';
import { initialInvoices } from './server/data/invoices';
import { initialMembers } from './server/data/members';
import { initialTickets } from './server/data/tickets';
import { resetDatabase } from './server/database';
import { nextAccountId } from './server/server';
import { namesOfMembersWith } from './users/members';

beforeEach(() => {
  setConnection('instant');
  resetDatabase();
});

afterEach(() => {
  window.location.hash = '';
});

function renderDashboard(path: string) {
  window.location.hash = `#/${path}`;
  return render(
    <ToastProvider>
      <Dashboard />
    </ToastProvider>,
  );
}

/**
 * Tries again for a while, as a table only lets the keyboard scroll it once it
 * has measured itself, just after it is first shown.
 */
const expectAccessible = (element: Element) =>
  vi.waitFor(() => checkAccessible(element), { timeout: 5000 });

/** Goes to a screen as a link would, and keeps the changes made so far. */
function open(screen: ScreenId, record?: string) {
  window.location.hash = hrefOf(screen, record);
}

test('only links records that exist', () => {
  const accountIds = initialAccounts.map(({ id }) => id);
  const linked = [...initialInvoices, ...initialTickets, ...initialEvents]
    .map(({ accountId }) => accountId)
    .filter((id) => id !== undefined);
  expect(accountIds).toEqual(expect.arrayContaining(linked));

  const owners = initialAccounts.map(({ owner }) => owner);
  expect(namesOfMembersWith('accounts', initialMembers)).toEqual(
    expect.arrayContaining(owners),
  );
  const assignees = initialTickets
    .map(({ assignee }) => assignee)
    .filter((name) => name !== null);
  expect(namesOfMembersWith('support', initialMembers)).toEqual(
    expect.arrayContaining(assignees),
  );
});

test.each([
  ['', 'Overview'],
  ['accounts/ACC-3402', 'Waypoint Insurance'],
  ['billing', 'Billing'],
  ['usage', 'Usage'],
  ['users', 'Users & roles'],
  ['audit', 'Audit log'],
  ['about', 'About Meridian'],
  ['accounts/ACC-9911', 'That page doesn’t exist'],
  ['session-expired', 'Your session expired'],
])('shows /%s', async (path, title) => {
  const screen = await renderDashboard(path);
  await expect
    .element(screen.getByRole('heading', { level: 1, name: title }))
    .toBeVisible();
  await expectAccessible(screen.container);
});

test('renews a contract from the overview', async () => {
  const screen = await renderDashboard('overview');
  const renewals = screen.getByRole('table', { name: 'Renewals at risk' });

  await userEvent.click(
    renewals.getByRole('link', { name: 'Halliwell Freight' }),
  );
  await userEvent.click(screen.getByRole('button', { name: 'Renew contract' }));
  await expect.element(screen.getByText('12 Sep 2027')).toBeVisible();

  await userEvent.click(screen.getByRole('link', { name: 'Overview' }));
  await expect.element(renewals).toMatchTextContent('Ardent Health Systems');
  await expect.element(renewals).not.toMatchTextContent('Halliwell Freight');
});

test('reactivates an account with the status it had', async () => {
  const screen = await renderDashboard('accounts/ACC-4471');

  await userEvent.click(screen.getByRole('button', { name: 'Suspend' }));
  await expect
    .element(screen.getByText('This account is suspended'))
    .toBeVisible();
  // The button that was pressed is gone.
  await expect.element(screen.getByRole('main')).toHaveFocus();

  await userEvent.click(screen.getByRole('button', { name: 'Reactivate' }));
  await expect
    .element(screen.getByRole('button', { name: 'Renew contract' }))
    .toBeVisible();
});

test('returns from an invoice to the account it was opened from', async () => {
  const screen = await renderDashboard('accounts/ACC-3402');

  await userEvent.click(screen.getByRole('link', { name: 'INV-24141' }));
  await userEvent.click(page.getByRole('button', { name: 'Record payment' }));
  await expect
    .element(
      screen.getByRole('heading', { level: 1, name: 'Waypoint Insurance' }),
    )
    .toBeVisible();

  const invoice = screen.getByRole('link', { name: 'INV-24141' });
  await expect.element(invoice).toHaveFocus();

  // The invoice doesn't open again.
  const wentBack = new Promise((resolve) =>
    window.addEventListener('popstate', resolve, { once: true }),
  );
  window.history.back();
  await wentBack;
  expect(window.location.hash).toBe(hrefOf('accounts', 'ACC-3402'));
});

test('returns from a ticket to the tab of the account it was opened from', async () => {
  const screen = await renderDashboard('accounts/ACC-3402');

  await userEvent.click(screen.getByRole('tab', { name: /^Tickets/ }));
  const ticket = screen.getByRole('link', { name: /^Card declined/ });
  await userEvent.click(ticket);
  await expect
    .element(page.getByRole('dialog', { name: /^Card declined/ }))
    .toBeVisible();
  await userEvent.keyboard('{Escape}');
  await expect.element(ticket).toHaveFocus();
});

test('changes the plan of an account only to another one', async () => {
  const screen = await renderDashboard('accounts/ACC-3402');
  await userEvent.click(screen.getByRole('button', { name: 'Change plan' }));
  const dialog = page.getByRole('dialog', { name: 'Change plan' });
  const change = dialog.getByRole('button', { name: 'Change plan' });
  const plan = dialog.getByRole('combobox', { name: 'New plan' });

  await userEvent.click(change);
  await expect
    .element(dialog.getByText(/^Waypoint Insurance is already on/))
    .toBeVisible();
  await expect.element(plan).toHaveFocus();

  await userEvent.click(plan);
  await userEvent.click(page.getByRole('option', { selected: false }).first());
  await userEvent.click(change);
  await expect.element(dialog).not.toBeInTheDocument();
  await expect
    .element(page.getByText(/^Waypoint Insurance moved to/))
    .toBeVisible();
});

test('focuses the page when the row that was used is gone', async () => {
  const screen = await renderDashboard('settings/api-keys');
  const revoke = screen.getByRole('button', { name: /^Revoke/ }).first();

  await userEvent.click(revoke);
  await userEvent.click(page.getByRole('button', { name: 'Revoke key' }));
  await expect.element(screen.getByRole('main')).toHaveFocus();
});

test('gives a new account an ID that no deleted one had', () => {
  const newest = initialAccounts[0]!;
  const others = initialAccounts.slice(1);
  expect(nextAccountId(others, initialEvents)).not.toBe(newest.id);
});

test('records a payment, which lowers the overdue amount', async () => {
  const screen = await renderDashboard('billing');
  await expect.element(screen.getByText('5 accounts')).toBeVisible();

  await userEvent.fill(screen.getByRole('searchbox'), 'beacon');
  await userEvent.click(screen.getByRole('combobox', { name: 'Status' }));
  await userEvent.click(page.getByRole('option', { name: 'Overdue' }));
  await userEvent.click(screen.getByRole('link', { name: /^INV-/ }));
  await userEvent.click(page.getByRole('button', { name: 'Record payment' }));
  await expect.element(screen.getByText('4 accounts')).toBeVisible();

  open('audit');
  await expect
    .element(screen.getByRole('row', { name: /invoice\.pay/ }).first())
    .toMatchTextContent('Beacon Rail Partners');
});

test('deletes an account and its tickets, but not its invoices', async () => {
  const screen = await renderDashboard('accounts/ACC-3217');

  await userEvent.click(screen.getByRole('button', { name: 'Delete account' }));
  const dialog = page.getByRole('alertdialog');
  await userEvent.fill(dialog.getByRole('textbox'), 'Calder & Voss');
  await userEvent.click(dialog.getByRole('button', { name: 'Delete account' }));
  await expect
    .element(screen.getByRole('heading', { level: 1, name: 'Accounts' }))
    .toBeVisible();
  await expect.element(screen.getByText(/^35 accounts/)).toBeVisible();

  open('support');
  await expect
    .element(screen.getByRole('button', { name: /^SAML/ }))
    .toBeVisible();
  await expect
    .element(screen.getByRole('button', { name: /^Invoice PDF/ }))
    .not.toBeInTheDocument();

  open('billing');
  await userEvent.fill(screen.getByRole('searchbox'), 'calder');
  await expect.element(screen.getByText('Showing 1–4 of 4')).toBeVisible();
});

test('opens only the screens of the role that signs in', async () => {
  const screen = await renderDashboard('overview');

  await userEvent.click(screen.getByRole('button', { name: /A\. Whitfield/ }));
  await userEvent.click(page.getByRole('menuitem', { name: 'Sign out' }));
  const email = screen.getByRole('textbox', { name: /Work email/ });
  await userEvent.fill(email, 't.ruiz@meridian.example');
  await userEvent.click(screen.getByRole('button', { name: /Okta/ }));
  await expect.element(screen.getByText(/member is suspended/)).toBeVisible();
  await expectAccessible(screen.container);

  await userEvent.fill(email, 's.nakamura@meridian.example');
  await userEvent.click(screen.getByRole('button', { name: /Okta/ }));
  await userEvent.click(screen.getByRole('link', { name: 'Billing' }));
  await expect
    .element(screen.getByText('You don’t have access to Billing'))
    .toBeVisible();
  await expectAccessible(screen.container);
});

test('invites a member once', async () => {
  const screen = await renderDashboard('users');

  await userEvent.click(screen.getByRole('button', { name: 'Invite member' }));
  const dialog = page.getByRole('dialog', { name: 'Invite member' });
  await userEvent.fill(
    dialog.getByRole('textbox', { name: /^Name/ }),
    'Ida Lund',
  );
  const email = dialog.getByRole('textbox', { name: /^Email/ });
  await userEvent.fill(email, 'm.tan');
  await userEvent.click(
    dialog.getByRole('button', { name: 'Send invitation' }),
  );
  await expect
    .element(dialog.getByText('Someone already uses this address.'))
    .toBeVisible();

  await userEvent.fill(email, 'i.lund');
  await userEvent.click(
    dialog.getByRole('button', { name: 'Send invitation' }),
  );
  await expect
    .element(screen.getByRole('row', { name: /Ida Lund/ }))
    .toMatchTextContent('Invited');
});

test('shows a chart as a table too', async () => {
  const screen = await renderDashboard('usage');

  await userEvent.click(screen.getByRole('button', { name: 'Show table' }));
  await expect
    .element(screen.getByRole('row', { name: /^31 Aug/ }))
    .toBeInTheDocument();
  await expectAccessible(screen.container);
});

test('suspends the filtered accounts, and undoes only that', async () => {
  const screen = await renderDashboard('accounts');
  const halliwell = screen.getByRole('row', { name: /Halliwell Freight/ });

  await userEvent.fill(screen.getByRole('searchbox'), 'halliwell');
  await expect.element(screen.getByText('Showing 1–1 of 1')).toBeVisible();

  await userEvent.click(
    screen.getByRole('checkbox', { name: 'Select all rows' }),
  );
  await userEvent.click(
    screen.getByRole('button', { name: 'Suspend', exact: true }),
  );
  await expect.element(halliwell).toMatchTextContent('Suspended');

  // A later change to something else stays.
  await userEvent.click(screen.getByRole('button', { name: /Reassign/ }));
  await userEvent.click(screen.getByRole('menuitem', { name: 'M. Coyle' }));
  await expect.element(halliwell).toMatchTextContent('M. Coyle');

  await userEvent.click(
    screen
      .getByRole('dialog', { name: 'Halliwell Freight suspended' })
      .getByRole('button', { name: 'Undo' }),
  );
  await expect.element(halliwell).toMatchTextContent('Renewal due');
  await expect.element(halliwell).toMatchTextContent('M. Coyle');
  await expectAccessible(screen.container);
});

test('answers a ticket and closes it', async () => {
  const screen = await renderDashboard('support');

  await userEvent.click(screen.getByRole('button', { name: /^SAML/ }));
  await userEvent.click(screen.getByRole('button', { name: 'Reply' }));
  // The reply box has the focus.
  await userEvent.keyboard('We are on it.');
  await userEvent.click(screen.getByRole('button', { name: 'Send reply' }));
  await expect
    .element(screen.getByRole('tab', { name: 'Messages (2)' }))
    .toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Close ticket' }));
  await expect
    .element(screen.getByRole('button', { name: /^SAML/ }))
    .not.toBeInTheDocument();
  await expectAccessible(screen.container);
});

test('keeps unsaved settings while another screen is open', async () => {
  const screen = await renderDashboard('settings');
  const name = screen.getByRole('textbox', { name: /Workspace name/ });

  await userEvent.clear(name);
  await userEvent.click(screen.getByRole('link', { name: 'Accounts' }));
  await userEvent.click(screen.getByRole('link', { name: 'Settings' }));
  // Saving from another section goes back to the field to correct.
  await userEvent.click(screen.getByRole('link', { name: 'API keys' }));
  await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));
  await expect
    .element(screen.getByText('The settings weren’t saved'))
    .toBeVisible();
  await expect.element(name).toHaveFocus();
  await expectAccessible(screen.container);

  await userEvent.fill(name, 'Acme');
  await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));
  await expect.element(screen.getByText('Settings saved')).toBeVisible();
});

test('says that a change failed, and keeps the form open', async () => {
  const screen = await renderDashboard('users');
  await expect.element(screen.getByText(/^16 members/)).toBeVisible();
  setConnection('failing');

  await userEvent.click(screen.getByRole('button', { name: 'Invite member' }));
  const dialog = page.getByRole('dialog', { name: 'Invite member' });
  const name = dialog.getByRole('textbox', { name: /^Name/ });
  await userEvent.fill(name, 'Ida Lund');
  await userEvent.fill(
    dialog.getByRole('textbox', { name: /^Email/ }),
    'i.lund',
  );
  const send = dialog.getByRole('button', { name: 'Send invitation' });
  await userEvent.click(send);
  await expect
    .element(page.getByText('The change wasn’t saved').first())
    .toBeInTheDocument();
  await expect.element(name).toHaveValue('Ida Lund');

  setConnection('instant');
  await userEvent.click(send);
  await expect
    .element(screen.getByRole('row', { name: /Ida Lund/ }))
    .toBeVisible();
});

test('offers to load a screen again', async () => {
  const screen = await renderDashboard('users');
  await expect.element(screen.getByText(/^16 members/)).toBeVisible();
  setConnection('failing');

  await userEvent.click(screen.getByRole('link', { name: 'Billing' }));
  await expect.element(screen.getByText('Couldn’t load Billing')).toBeVisible();
  await expectAccessible(screen.container);

  // What was loaded before is still there.
  await userEvent.click(screen.getByRole('link', { name: 'Users & roles' }));
  await expect.element(screen.getByText(/^16 members/)).toBeVisible();

  await userEvent.click(screen.getByRole('link', { name: 'Billing' }));
  await expect.element(screen.getByText('Couldn’t load Billing')).toBeVisible();
  setConnection('instant');
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  await expect.element(screen.getByText('5 accounts')).toBeVisible();
});

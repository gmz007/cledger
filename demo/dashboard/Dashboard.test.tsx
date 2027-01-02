import { expect, onTestFinished, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { setConnection } from '../shared/connection';
import {
  expectAccessible,
  renderDashboard,
  startFresh,
} from './renderDashboard';
import { hrefOf, type ScreenId } from './screens';
import { initialAccounts } from './accounts/sampleAccounts';
import { initialEvents } from './audit/sampleEvents';
import { initialInvoices } from './billing/sampleInvoices';
import { initialTickets } from './support/sampleTickets';
import { db, withScreens } from './data';
import { today } from './shared/today';
import {
  changeAccounts,
  nextAccountId,
  undoAccountChange,
} from './api/accounts';
import { namesOfMembersWith } from './users/members';

startFresh();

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

  const members = db.members.map(withScreens);
  const owners = initialAccounts.map(({ owner }) => owner);
  expect(namesOfMembersWith('accounts', members)).toEqual(
    expect.arrayContaining(owners),
  );
  const assignees = initialTickets
    .map(({ assignee }) => assignee)
    .filter((name) => name !== null);
  expect(namesOfMembersWith('support', members)).toEqual(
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
  ['accounts/ACC-9911', 'That account doesn’t exist'],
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
  await userEvent.click(
    dialog.getByRole('combobox', { name: 'Effective from' }),
  );
  await userEvent.click(page.getByRole('option', { name: 'Immediately' }));
  await userEvent.click(change);
  await expect.element(dialog).not.toBeInTheDocument();
  await expect
    .element(page.getByText(/^Waypoint Insurance moved to/))
    .toBeVisible();
});

test('moves an account to a plan on the chosen day, and keeps the reason', async () => {
  const screen = await renderDashboard('accounts/ACC-3102');
  const openDialog = () =>
    userEvent.click(screen.getByRole('button', { name: 'Change plan' }));
  const dialog = page.getByRole('dialog', { name: 'Change plan' });
  const choose = async (field: string, option: string) => {
    await userEvent.click(dialog.getByRole('combobox', { name: field }));
    await userEvent.click(page.getByRole('option', { name: option }));
  };
  const save = () =>
    userEvent.click(dialog.getByRole('button', { name: 'Change plan' }));

  await openDialog();
  await choose('New plan', 'Enterprise');
  await choose('Effective from', 'Custom date');
  await userEvent.fill(
    dialog.getByRole('textbox', { name: /Reason/ }),
    'Agreed on the phone',
  );
  await save();
  await expect
    .element(screen.getByText('Growth, Enterprise from 01 Nov 2026'))
    .toBeVisible();
  await userEvent.click(screen.getByRole('tab', { name: /^Activity/ }));
  await expect.element(screen.getByText('Agreed on the phone')).toBeVisible();

  // The plan it has now calls the move off.
  await openDialog();
  await save();
  await expect
    .element(page.getByText('Vandermere Retail will stay on Growth'))
    .toBeVisible();
  await userEvent.click(page.getByRole('button', { name: 'Undo' }).first());
  await expect
    .element(screen.getByText('Growth, Enterprise from 01 Nov 2026'))
    .toBeVisible();
});

test('changes and counts only the accounts on another plan', async () => {
  const onGrowth = db.accounts.filter(({ plan }) => plan === 'Growth');
  const other = db.accounts.find(({ plan }) => plan === 'Standard')!;
  const { accounts } = await changeAccounts({
    type: 'change-plan',
    plan: 'Growth',
    startsOn: today,
    accountIds: [onGrowth[0]!.id, onGrowth[1]!.id, other.id],
  });
  expect(accounts.map(({ id }) => id)).toEqual([other.id]);
});

test('focuses the page when the row that was used is gone', async () => {
  const screen = await renderDashboard('settings/integrations');

  await userEvent.click(
    screen.getByRole('button', { name: 'Actions for Staging tests' }),
  );
  await userEvent.click(page.getByRole('menuitem', { name: 'Revoke' }));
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

test('shows the value of a column until Escape is pressed', async () => {
  const screen = await renderDashboard('usage');
  const chart = screen.getByRole('img', { name: /31 Aug/ });
  const value = () => chart.element().querySelector('.chart-value');

  await userEvent.hover(chart);
  await expect.poll(value).not.toBeNull();
  await userEvent.keyboard('{Escape}');
  await expect.poll(value).toBeNull();
});

test.each([
  ['accounts', 'Accounts'],
  ['billing/new', 'New invoice'],
  ['billing/INV-24168/edit', 'Edit INV-24168'],
  ['billing/INV-24168', 'INV-24168 · Billing'],
  ['support/TKT-20871', 'TKT-20871 · Support queue'],
  ['settings', 'General · Settings'],
  ['settings/notifications', 'Notifications · Settings'],
  ['settings/nope', 'Not found'],
  ['invoice/INV-24168/pay', 'Pay invoice INV-24168'],
])('names the page %s in the title of the window', async (path, title) => {
  await renderDashboard(path);

  await expect
    .poll(() => document.title)
    .toBe(`${title} · Meridian Operations`);
});

test('puts a pair of fields below each other when a date would not fit', async () => {
  const { innerWidth, innerHeight } = window;
  onTestFinished(() => page.viewport(innerWidth, innerHeight));
  await page.viewport(320, 800);
  const screen = await renderDashboard('billing/new');
  const date = screen.getByRole('combobox', { name: 'Date' });
  const due = screen.getByRole('combobox', { name: 'Due' });
  await expect.element(date).toBeVisible();

  expect(due.element().getBoundingClientRect().top).toBeGreaterThan(
    date.element().getBoundingClientRect().bottom,
  );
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

test('asks before a ticket closes with a reply that was not sent', async () => {
  const screen = await renderDashboard('support');
  await userEvent.click(screen.getByRole('button', { name: /^SAML/ }));
  await userEvent.click(screen.getByRole('button', { name: 'Reply' }));
  await userEvent.keyboard('Half a reply');
  const close = screen.getByRole('button', { name: 'Close ticket' });
  const question = page.getByRole('alertdialog', {
    name: 'Discard your reply?',
  });

  await userEvent.click(close);
  await userEvent.click(question.getByRole('button', { name: 'Cancel' }));
  await expect
    .element(screen.getByRole('textbox', { name: 'Reply' }))
    .toHaveValue('Half a reply');

  await userEvent.click(close);
  await expectAccessible(question.element());
  await userEvent.click(
    question.getByRole('button', { name: 'Discard and close' }),
  );
  await expect
    .element(screen.getByRole('button', { name: /^SAML/ }))
    .not.toBeInTheDocument();
});

test('says that a record or a page doesn’t exist', async () => {
  const screen = await renderDashboard('billing/INV-99999');
  await expect
    .element(screen.getByText('Invoice INV-99999 doesn’t exist'))
    .toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
  await expect
    .element(screen.getByText('Invoice INV-99999 doesn’t exist'))
    .not.toBeInTheDocument();

  open('support', 'TKT-1');
  await expect
    .element(screen.getByText('Ticket TKT-1 doesn’t exist'))
    .toBeVisible();
  open('settings', 'nowhere');
  await expect
    .element(screen.getByRole('heading', { name: 'That page doesn’t exist' }))
    .toBeVisible();
  open('accounts', 'ACC-1');
  await expect
    .element(
      screen.getByRole('heading', { name: 'That account doesn’t exist' }),
    )
    .toBeVisible();
});

test('drops unsaved settings when someone signs out', async () => {
  const screen = await renderDashboard('settings');
  const name = screen.getByRole('textbox', { name: /Workspace name/ });
  await userEvent.fill(name, 'A draft');
  await userEvent.click(screen.getByRole('button', { name: /A\. Whitfield/ }));
  await userEvent.click(page.getByRole('menuitem', { name: 'Sign out' }));
  await userEvent.fill(
    screen.getByRole('textbox', { name: /mail/ }),
    'a.whitfield@meridian.example',
  );
  await userEvent.keyboard('{Enter}');
  await expect
    .element(screen.getByRole('heading', { name: 'Overview' }))
    .toBeVisible();
  open('settings');
  await expect.element(name).toHaveValue(db.settings.workspaceName);
});

test('keeps unsaved settings while another screen is open', async () => {
  const screen = await renderDashboard('settings');
  const name = screen.getByRole('textbox', { name: /Workspace name/ });

  await userEvent.clear(name);
  await userEvent.click(screen.getByRole('link', { name: 'Accounts' }));
  await userEvent.click(screen.getByRole('link', { name: 'Settings' }));
  // Saving from another section goes back to the field to correct.
  await userEvent.click(
    screen.getByRole('link', { name: 'API & integrations' }),
  );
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

  setConnection('instant');
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  await expect.element(screen.getByText('5 accounts')).toBeVisible();
});

test('shows bars while a screen loads', async () => {
  const screen = await renderDashboard('users');
  await expect.element(screen.getByText(/^16 members/)).toBeVisible();
  setConnection('slow');

  await userEvent.click(screen.getByRole('link', { name: 'Billing' }));
  const invoices = screen.getByRole('table', { name: 'Invoices' });
  await expect.element(screen.getByText('Loading…')).toBeVisible();
  await expect.element(invoices).toHaveAttribute('aria-busy', 'true');
  // Not a wrong number in the meantime.
  expect(screen.container.textContent).not.toMatch(/\$0|0 invoices|NaN/);
  await expectAccessible(screen.container);

  await expect
    .element(screen.getByText('5 accounts'), { timeout: 6000 })
    .toBeVisible();
  await expect.element(invoices).toHaveAttribute('aria-busy', 'false');
});

test('sends a change once, and keeps the focus on its button', async () => {
  const screen = await renderDashboard('billing/INV-24141');
  const remind = page.getByRole('button', { name: 'Send reminder' });
  await expect.element(remind).toBeVisible();
  const before = db.events.length;
  setConnection('slow');

  await userEvent.click(remind);
  await expect.element(remind).toHaveAttribute('aria-busy', 'true');
  await expect.element(remind).toHaveFocus();
  await expect
    .element(page.getByRole('button', { name: 'Record payment' }))
    .toBeDisabled();
  await userEvent.keyboard('{Enter}');
  await userEvent.keyboard('{Enter}');

  await expect.poll(() => db.events.length, { timeout: 5000 }).toBe(before + 1);
  setConnection('instant');
  await expect
    .element(page.getByText('INV-24141 sent as a reminder'), { timeout: 5000 })
    .toBeVisible();
  await expect.element(remind).not.toBeInTheDocument();
  expect(db.events.length).toBe(before + 1);
  await expect
    .element(screen.getByRole('heading', { level: 1, name: 'Billing' }))
    .toBeVisible();
});

test('keeps the record when deleting it fails', async () => {
  const screen = await renderDashboard('accounts/ACC-3217');
  await userEvent.click(screen.getByRole('button', { name: 'Delete account' }));
  const dialog = page.getByRole('alertdialog', { name: 'Delete account' });
  await userEvent.fill(dialog.getByRole('textbox'), 'Calder & Voss');
  setConnection('failing');
  await userEvent.click(dialog.getByRole('button', { name: 'Delete account' }));

  await expect
    .element(page.getByText('The change wasn’t saved').first())
    .toBeInTheDocument();
  await expect.element(dialog).toBeVisible();
  expect(window.location.hash).toBe(hrefOf('accounts', 'ACC-3217'));
  expect(db.accounts.some(({ id }) => id === 'ACC-3217')).toBe(true);
});

test('offers undo again after it failed', async () => {
  const screen = await renderDashboard('accounts/ACC-4471');
  await userEvent.click(screen.getByRole('button', { name: 'Suspend' }));
  const undo = page.getByRole('button', { name: 'Undo' });
  await expect.element(undo).toBeVisible();

  setConnection('failing');
  await userEvent.click(undo);
  await expect
    .element(page.getByText('The change wasn’t saved').first())
    .toBeInTheDocument();
  await expect
    .element(screen.getByText('This account is suspended'))
    .toBeVisible();

  setConnection('instant');
  await userEvent.click(
    page.getByRole('button', { name: 'Try again', includeHidden: true }),
  );
  await expect.element(page.getByText('Change undone')).toBeVisible();
  await expect
    .element(screen.getByRole('button', { name: 'Renew contract' }))
    .toBeVisible();
});

test('undoes a change to several accounts, except a deleted one', async () => {
  const [first, second, third] = db.accounts;
  const accountIds = [first!.id, second!.id, third!.id];
  const { previous } = await changeAccounts({
    type: 'reassign',
    owner: 'M. Coyle',
    accountIds,
  });
  await changeAccounts({
    type: 'change-plan',
    plan: 'Standard',
    startsOn: today,
    accountIds,
  });
  db.accounts = db.accounts.filter((account) => account.id !== second!.id);

  await undoAccountChange(previous);
  expect(db.accounts.slice(0, 2)).toMatchObject([
    { id: first!.id, owner: first!.owner, plan: 'Standard' },
    { id: third!.id, owner: third!.owner, plan: 'Standard' },
  ]);
  expect(db.accounts.some((account) => account.id === second!.id)).toBe(false);
});

test('keeps unsaved settings when saving fails, and what is typed meanwhile', async () => {
  const screen = await renderDashboard('settings');
  const name = screen.getByRole('textbox', { name: /Workspace name/ });
  const save = screen.getByRole('button', { name: 'Save changes' });
  await userEvent.fill(name, 'Acme');
  setConnection('failing');
  await userEvent.click(save);
  await expect
    .element(page.getByText('The change wasn’t saved').first())
    .toBeInTheDocument();
  await expect.element(name).toHaveValue('Acme');

  setConnection('slow');
  await userEvent.click(save);
  await userEvent.fill(name, 'Acme Ltd');
  await expect
    .poll(() => db.settings.workspaceName, { timeout: 5000 })
    .toBe('Acme');
  setConnection('instant');
  await expect
    .element(screen.getByText('Settings saved'), { timeout: 5000 })
    .toBeVisible();
  await expect.element(name).toHaveValue('Acme Ltd');
  await expect.element(save).toBeVisible();
});

test('shows two quick choices in a ticket at once', async () => {
  const screen = await renderDashboard('support');
  await userEvent.click(screen.getByRole('button', { name: /^SAML/ }));
  const dialog = page.getByRole('dialog', { name: /^SAML/ });
  const assignee = dialog.getByRole('combobox', { name: 'Assignee' });
  const priority = dialog.getByRole('combobox', { name: 'Priority' });
  setConnection('slow');

  await userEvent.click(assignee);
  await userEvent.click(page.getByRole('option', { name: 'M. Tan' }));
  await userEvent.click(priority);
  await userEvent.click(page.getByRole('option', { name: 'Low' }));
  // Before the first of the two requests has been answered.
  await expect.element(priority, { timeout: 1000 }).toMatchTextContent('Low');
  await expect
    .element(assignee, { timeout: 1000 })
    .toMatchTextContent('M. Tan');
});

test('signs out, and says when that fails', async () => {
  const screen = await renderDashboard('overview');
  const user = screen.getByRole('button', { name: /A\. Whitfield/ });
  await expect.element(user).toBeVisible();
  setConnection('failing');
  await userEvent.click(user);
  await userEvent.click(page.getByRole('menuitem', { name: 'Sign out' }));
  await expect
    .element(page.getByText('The change wasn’t saved').first())
    .toBeInTheDocument();
  await expect.element(user).toBeVisible();
});

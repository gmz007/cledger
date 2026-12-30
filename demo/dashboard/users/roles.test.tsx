import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { setConnection } from '../../shared/loadAndChange';
import {
  expectAccessible,
  renderDashboard,
  startFresh,
} from '../renderDashboard';

startFresh();

/** Leaves the app from the menu of the person who is signed in. */
async function signOut() {
  await userEvent.click(page.getByRole('button', { name: /▾/ }));
  await userEvent.click(page.getByRole('menuitem', { name: 'Sign out' }));
}

/** Signs in from the sign-in page as someone else. */
async function signInAs(name: string) {
  await userEvent.fill(
    page.getByRole('textbox', { name: /Work email/ }),
    `${name}@meridian.example`,
  );
  await userEvent.click(page.getByRole('button', { name: /^Continue with/ }));
}

async function openFromUserMenu(item: string) {
  await userEvent.click(page.getByRole('button', { name: /A\. Whitfield/ }));
  await userEvent.click(page.getByRole('menuitem', { name: item }));
}

test('opens another screen for everyone with a role', async () => {
  const screen = await renderDashboard('users');
  await userEvent.click(screen.getByRole('button', { name: 'Manage roles' }));
  const dialog = page.getByRole('dialog', { name: 'Manage roles' });
  await expectAccessible(dialog.element());
  await userEvent.click(dialog.getByLabelText('Support opens Billing'));
  await userEvent.click(dialog.getByRole('button', { name: 'Save roles' }));
  await expect
    .element(screen.getByText('Accounts, billing, usage and support queue'))
    .toBeVisible();

  await signOut();
  await userEvent.fill(
    screen.getByRole('textbox', { name: /Work email/ }),
    's.nakamura@meridian.example',
  );
  await userEvent.click(screen.getByRole('button', { name: /Okta/ }));
  await userEvent.click(screen.getByRole('link', { name: 'Billing' }));
  await expect
    .element(screen.getByRole('heading', { name: 'Billing', level: 1 }))
    .toBeVisible();
});

test('starts with the screen that someone prefers', async () => {
  const screen = await renderDashboard('overview');
  await openFromUserMenu('Preferences');
  const dialog = page.getByRole('dialog', { name: 'Preferences' });
  await userEvent.click(dialog.getByRole('combobox', { name: /^Start with/ }));
  await userEvent.click(page.getByRole('option', { name: 'Support queue' }));
  await expectAccessible(dialog.element());
  await userEvent.click(
    dialog.getByRole('button', { name: 'Save preferences' }),
  );
  await expect.element(dialog).not.toBeInTheDocument();

  await signOut();
  await userEvent.click(screen.getByRole('button', { name: /Okta/ }));
  await expect
    .element(screen.getByRole('heading', { name: 'Support queue', level: 1 }))
    .toBeVisible();
});

test('changes the profile of the person who is signed in', async () => {
  const screen = await renderDashboard('users');
  await openFromUserMenu('Profile');
  const dialog = page.getByRole('dialog', { name: 'Profile' });
  await userEvent.fill(dialog.getByRole('textbox', { name: 'Job' }), 'Founder');
  await expectAccessible(dialog.element());
  await userEvent.click(dialog.getByRole('button', { name: 'Save profile' }));
  await expect
    .element(screen.getByRole('row', { name: /Alice Whitfield/ }))
    .toMatchTextContent('Founder');
});

test('lets only administrators use a password with single sign-on', async () => {
  const screen = await renderDashboard('overview');
  await signOut();
  await userEvent.click(screen.getByRole('button', { name: 'Use a password' }));
  const email = screen.getByRole('textbox', { name: /Work email/ });
  const password = screen.getByLabelText(/^Password/);
  const signIn = screen.getByRole('button', { name: 'Sign in' });

  await userEvent.fill(email, 'm.tan@meridian.example');
  await userEvent.fill(password, 'bridge-2016');
  await userEvent.click(signIn);
  await expect
    .element(screen.getByText('Your role has to sign in with Okta.'))
    .toBeVisible();
  await expectAccessible(screen.container);

  await userEvent.fill(email, 'a.whitfield@meridian.example');
  await userEvent.fill(password, 'bridge-2017');
  await userEvent.click(signIn);
  await expect
    .element(screen.getByText('The password is wrong.'))
    .toBeVisible();

  await userEvent.fill(password, 'bridge-2016');
  await userEvent.click(signIn);
  await expect
    .element(screen.getByRole('heading', { name: 'Overview', level: 1 }))
    .toBeVisible();
});

test('warns before the audit log keeps less', async () => {
  const screen = await renderDashboard('audit');
  await userEvent.click(
    screen.getByRole('button', { name: 'Configure retention' }),
  );
  const dialog = page.getByRole('dialog', { name: 'Configure retention' });
  await userEvent.click(dialog.getByRole('combobox'));
  await userEvent.click(page.getByRole('option', { name: '12 months' }));
  await expect
    .element(dialog.getByText(/older than 12 months will be deleted/))
    .toBeVisible();
  await expectAccessible(dialog.element());
  await userEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await expect
    .element(screen.getByText(/kept for 12 months/i).first())
    .toBeVisible();
});

test('closes a screen for a role, also as the screen to start with', async () => {
  const screen = await renderDashboard('overview');
  await signOut();
  await signInAs('j.okafor');
  await userEvent.click(screen.getByRole('button', { name: /J\. Okafor/ }));
  await userEvent.click(page.getByRole('menuitem', { name: 'Preferences' }));
  await userEvent.click(page.getByRole('combobox', { name: /^Start with/ }));
  await userEvent.click(page.getByRole('option', { name: 'Billing' }));
  await userEvent.click(page.getByRole('button', { name: 'Save preferences' }));
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
  await signOut();

  await signInAs('a.whitfield');
  await userEvent.click(screen.getByRole('link', { name: 'Users & roles' }));
  await userEvent.click(screen.getByRole('button', { name: 'Manage roles' }));
  await userEvent.click(page.getByLabelText('Finance opens Billing'));
  await userEvent.click(page.getByRole('button', { name: 'Save roles' }));
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
  await signOut();

  await signInAs('j.okafor');
  await expect
    .element(screen.getByRole('heading', { name: 'Overview', level: 1 }))
    .toBeVisible();
  await userEvent.click(screen.getByRole('link', { name: 'Billing' }));
  await expect
    .element(screen.getByText(/Billing needs the role Administrator\./))
    .toBeVisible();
});

test('changes a role with the keyboard, and keeps it when saving fails', async () => {
  const screen = await renderDashboard('users');
  const manage = screen.getByRole('button', { name: 'Manage roles' });
  await expect.element(manage).toBeEnabled();
  manage.element().focus();
  await userEvent.keyboard('{Enter}');
  const dialog = page.getByRole('dialog', { name: 'Manage roles' });
  const save = dialog.getByRole('button', { name: 'Save roles' });
  const settings = dialog.getByLabelText('Engineering opens Settings');
  await expect.element(save).toBeDisabled();
  settings.element().focus();
  await userEvent.keyboard(' ');
  await expect.element(settings).toBeChecked();

  setConnection('failing');
  await userEvent.click(save);
  await expect
    .element(page.getByText('The change wasn’t saved').first())
    .toBeInTheDocument();
  await expect.element(settings).toBeChecked();

  setConnection('instant');
  await userEvent.click(save);
  await expect.element(dialog).not.toBeInTheDocument();
  await expect.element(manage).toHaveFocus();
  await expect
    .element(screen.getByText('Usage, support queue, audit log and settings'))
    .toBeVisible();
});

test('returns to the menu of the person after a dialog', async () => {
  const screen = await renderDashboard('overview');
  await openFromUserMenu('Profile');
  await expect.element(page.getByRole('dialog')).toBeVisible();
  await userEvent.keyboard('{Escape}');
  await expect
    .element(screen.getByRole('button', { name: /A\. Whitfield/ }))
    .toHaveFocus();
});

test('offers to load the preferences again', async () => {
  const screen = await renderDashboard('overview');
  await expect.element(screen.getByText('Top accounts')).toBeVisible();
  setConnection('failing');
  await openFromUserMenu('Preferences');
  await expect
    .element(page.getByText('Couldn’t load your preferences'))
    .toBeVisible();
  setConnection('instant');
  await userEvent.click(page.getByRole('button', { name: 'Try again' }));
  await expect
    .element(page.getByRole('checkbox', { name: /^A ticket is assigned/ }))
    .toBeChecked();
});

test('sends a link for a forgotten password', async () => {
  const screen = await renderDashboard('overview');
  await signOut();
  await userEvent.click(screen.getByRole('button', { name: 'Use a password' }));
  const email = screen.getByRole('textbox', { name: /Work email/ });
  const forgot = screen.getByRole('button', { name: 'Forgot password?' });
  await userEvent.fill(email, '');
  await userEvent.click(forgot);
  await expect
    .element(screen.getByText('Enter your email address first.'))
    .toBeVisible();
  await userEvent.fill(email, 'stranger@example.com');
  await userEvent.click(forgot);
  // The answer is the same for an address that nobody has.
  await expect
    .element(page.getByText('Check your email').first())
    .toBeInTheDocument();
});

test('lets everyone use a password without single sign-on', async () => {
  const screen = await renderDashboard('settings/authentication');
  await userEvent.click(
    screen.getByRole('switch', { name: /Enforce single sign-on/ }),
  );
  await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));
  await expect.element(page.getByText('Settings saved')).toBeVisible();
  await signOut();

  await expect
    .element(screen.getByRole('button', { name: 'Email me a link' }))
    .toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Use a password' }));
  await userEvent.fill(
    screen.getByRole('textbox', { name: /Work email/ }),
    'm.tan@meridian.example',
  );
  await userEvent.fill(screen.getByLabelText(/^Password/), 'bridge-2016');
  await userEvent.keyboard('{Enter}');
  await expect
    .element(screen.getByRole('button', { name: /M\. Tan/ }))
    .toBeVisible();
});

test('lists the largest accounts, and links them only by role', async () => {
  const screen = await renderDashboard('overview');
  const accounts = screen.getByRole('table', { name: 'Top accounts' });
  await expect
    .element(accounts.getByRole('row').nth(1))
    .toMatchTextContent('Halliwell Freight');
  await expect
    .element(screen.getByRole('link', { name: 'View all 36' }))
    .toBeVisible();
  await signOut();
  await signInAs('k.mensah');
  await expect.element(accounts.getByText('Halliwell Freight')).toBeVisible();
  await expect.element(accounts.getByRole('link')).not.toBeInTheDocument();
  await expect
    .element(screen.getByRole('link', { name: /^View all/ }))
    .not.toBeInTheDocument();
});

import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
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

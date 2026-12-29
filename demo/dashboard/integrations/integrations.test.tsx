import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { setConnection } from '../../shared/mockServer';
import {
  expectAccessible,
  renderDashboard,
  startFresh,
} from '../renderDashboard';

startFresh();

test('creates a key and shows its secret once', async () => {
  const screen = await renderDashboard('settings/integrations');
  await userEvent.click(screen.getByRole('button', { name: 'Create key' }));
  const dialog = page.getByRole('dialog', { name: 'Create API key' });
  const create = dialog.getByRole('button', { name: 'Create key' });
  const name = dialog.getByRole('textbox', { name: /^Name/ });

  await userEvent.click(create);
  await expect
    .element(dialog.getByText('Choose at least one permission.'))
    .toBeVisible();
  await expectAccessible(document.body);

  await userEvent.click(dialog.getByRole('checkbox', { name: 'usage:read' }));
  await userEvent.fill(name, 'Billing sync');
  await userEvent.click(create);
  await expect
    .element(dialog.getByText('Another key has this name.'))
    .toBeVisible();

  await userEvent.fill(name, 'Night report');
  await userEvent.click(create);
  const secret = page.getByRole('dialog', { name: 'Key for Night report' });
  await expect
    .element(secret.getByRole('textbox', { name: 'Key' }))
    .toHaveValue(expect.stringMatching(/^mrd_[0-9a-f]{32}$/));

  await userEvent.click(secret.getByRole('button', { name: 'Done' }));
  await expect
    .element(screen.getByRole('row', { name: /Night report/ }))
    .toMatchTextContent('29 Nov 2026');
  await expectAccessible(screen.container);
});

test('rotates a key, and lets the old one work for a day', async () => {
  const screen = await renderDashboard('settings/integrations');
  await userEvent.click(
    screen.getByRole('button', { name: 'Actions for Billing sync' }),
  );
  await userEvent.click(page.getByRole('menuitem', { name: 'Rotate' }));
  await userEvent.click(page.getByRole('button', { name: 'Rotate key' }));
  await userEvent.click(page.getByRole('button', { name: 'Done' }));

  const keys = screen.getByRole('row', { name: /Billing sync/ });
  await expect.element(keys.nth(0)).toMatchTextContent('Active');
  await expect.element(keys.nth(1)).toMatchTextContent('01 Sep 2026');
});

test('disconnects Okta only once nobody has to sign in with it', async () => {
  const screen = await renderDashboard('settings/integrations');
  const configure = screen.getByRole('button', { name: 'Configure Okta' });
  const disconnect = page.getByRole('button', { name: 'Disconnect' });

  await userEvent.click(configure);
  await userEvent.click(disconnect);
  await userEvent.click(disconnect);
  await expect
    .element(page.getByText(/^Members sign in with Okta/).first())
    .toBeInTheDocument();
  await userEvent.click(page.getByRole('button', { name: 'Cancel' }));

  await userEvent.click(screen.getByRole('link', { name: 'Authentication' }));
  await userEvent.click(
    screen.getByRole('switch', { name: /Enforce single sign-on/ }),
  );
  await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));
  await expect.element(page.getByText('Settings saved')).toBeVisible();

  await userEvent.click(
    screen.getByRole('link', { name: 'API & integrations' }),
  );
  await userEvent.click(configure);
  await userEvent.click(disconnect);
  await userEvent.click(disconnect);
  await expect
    .element(screen.getByRole('button', { name: 'Connect Okta' }))
    .toBeVisible();
  await expect.element(screen.getByText('2 of 6 connected')).toBeVisible();
});

test('sends a failed delivery again', async () => {
  const screen = await renderDashboard('settings/integrations');
  const webhook = screen.getByRole('row', { name: /hooks\.meridian/ });
  await expect.element(webhook).toMatchTextContent('99.4%');

  await userEvent.click(
    screen.getByRole('button', { name: 'https://hooks.meridian.example/v2' }),
  );
  await expectAccessible(document.body);
  await userEvent.click(
    page.getByRole('button', { name: 'Send again: account.suspend' }),
  );
  await expect
    .element(page.getByText('account.suspend delivered').first())
    .toBeInTheDocument();
  await userEvent.keyboard('{Escape}');
  await expect.element(webhook).toMatchTextContent('99.6%');
});

test('offers to load the section again', async () => {
  const screen = await renderDashboard('settings');
  await expect.element(screen.getByText('Fiscal year starts')).toBeVisible();
  setConnection('failing');
  await userEvent.click(
    screen.getByRole('link', { name: 'API & integrations' }),
  );
  await expect
    .element(screen.getByText('Couldn’t load API & integrations'))
    .toBeVisible();

  setConnection('instant');
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  await expect
    .element(screen.getByRole('row', { name: /Staging tests/ }))
    .toBeVisible();
});

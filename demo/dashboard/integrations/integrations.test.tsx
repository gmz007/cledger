import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { setConnection } from '../../shared/connection';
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
  await expect.element(name).toHaveFocus();
  await expectAccessible(document.body);

  await userEvent.click(dialog.getByRole('checkbox', { name: 'usage:read' }));
  await userEvent.fill(name, 'Billing sync');
  await userEvent.click(create);
  await expect
    .element(dialog.getByText('Another key has this name.'))
    .toBeVisible();
  await expect.element(name).toHaveFocus();

  await userEvent.fill(name, 'Night report');
  await userEvent.click(create);
  const secret = page.getByRole('dialog', { name: 'Key for Night report' });
  await expect
    .element(secret.getByRole('textbox', { name: 'Key' }))
    .toHaveValue(expect.stringMatching(/^mrd_[0-9a-f]{32}$/));

  // A stray click must not lose it.
  await userEvent.click(document.body, { position: { x: 5, y: 5 } });
  await expect.element(secret).toBeVisible();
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
    screen.getByRole('checkbox', { name: /Enforce single sign-on/ }),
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

test('takes the place of its panels while the settings load', async () => {
  const screen = await renderDashboard('about');
  await expect
    .element(screen.getByRole('heading', { name: 'About Meridian' }))
    .toBeVisible();
  setConnection('slow');
  window.location.hash = '#/settings/integrations';

  // Sooner than the settings, so that the page doesn't grow once they are there.
  for (const name of ['API keys', 'Integrations', 'Webhooks', 'Rate limit']) {
    await expect
      .element(screen.getByRole('heading', { name, exact: true }), {
        timeout: 1000,
      })
      .toBeVisible();
  }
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

test('adds, changes and deletes a webhook', async () => {
  const screen = await renderDashboard('settings/integrations');
  await userEvent.click(screen.getByRole('button', { name: 'Add webhook' }));
  const dialog = page.getByRole('dialog', { name: 'Add webhook' });
  const add = dialog.getByRole('button', { name: 'Add webhook' });
  const address = dialog.getByRole('textbox', { name: /^Address/ });

  await userEvent.fill(address, 'hooks.meridian.example');
  await userEvent.click(add);
  await expect
    .element(dialog.getByText('Choose at least one event.'))
    .toBeVisible();
  await expect.element(address).toBeInvalid();
  await expectAccessible(document.body);

  await userEvent.click(dialog.getByRole('checkbox').first());
  await userEvent.fill(address, 'https://hooks.meridian.example/v2');
  await userEvent.click(add);
  await expect
    .element(dialog.getByText('Another webhook uses this address.'))
    .toBeVisible();
  await userEvent.fill(address, 'https://erp.meridian.example/in');
  await userEvent.click(add);

  const row = screen.getByRole('row', { name: /erp\.meridian/ });
  await expect.element(row).toMatchTextContent('1 event');
  const actions = row.getByRole('button', { name: /^Actions/ });
  await userEvent.click(actions);
  await userEvent.click(page.getByRole('menuitem', { name: 'Edit' }));
  const edit = page.getByRole('dialog', { name: 'Edit webhook' });
  await userEvent.click(edit.getByRole('checkbox').nth(1));
  await userEvent.click(edit.getByRole('button', { name: 'Save changes' }));
  await expect.element(row).toMatchTextContent('2 events');

  await userEvent.click(actions);
  await userEvent.click(page.getByRole('menuitem', { name: 'Delete webhook' }));
  await userEvent.click(page.getByRole('button', { name: 'Delete webhook' }));
  await expect.element(row).not.toBeInTheDocument();
});

test('connects a service at a valid address', async () => {
  const screen = await renderDashboard('settings/integrations');
  await expect.element(screen.getByText('3 of 6 connected')).toBeVisible();
  await userEvent.click(
    screen.getByRole('button', { name: /^Connect / }).first(),
  );
  const dialog = page.getByRole('dialog', { name: /^Connect / });
  const address = dialog.getByRole('textbox', { name: /^Address/ });
  const connect = dialog.getByRole('button', { name: 'Connect' });

  await userEvent.fill(address, 'https://meridian');
  await userEvent.click(connect);
  await expect
    .element(dialog.getByText(/^Enter an address without https/))
    .toBeVisible();
  await userEvent.fill(address, 'meridian.service.example');
  await userEvent.click(connect);
  await expect.element(screen.getByText('4 of 6 connected')).toBeVisible();
});

test('keeps a key that couldn’t be created in the form', async () => {
  const screen = await renderDashboard('settings/integrations');
  await expect
    .element(screen.getByRole('row', { name: /Staging tests/ }))
    .toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Create key' }));
  const dialog = page.getByRole('dialog', { name: 'Create API key' });
  const name = dialog.getByRole('textbox', { name: /^Name/ });
  await userEvent.fill(name, 'Night report');
  await userEvent.click(dialog.getByRole('checkbox', { name: 'usage:read' }));

  setConnection('failing');
  const create = dialog.getByRole('button', { name: 'Create key' });
  await userEvent.click(create);
  await expect
    .element(page.getByText('The change wasn’t saved').first())
    .toBeInTheDocument();
  await expect.element(name).toHaveValue('Night report');

  setConnection('instant');
  await userEvent.click(create);
  await expect
    .element(page.getByRole('dialog', { name: 'Key for Night report' }))
    .toBeVisible();
});

test('opens and leaves the menu of a key with the keyboard', async () => {
  const screen = await renderDashboard('settings/integrations');
  const actions = screen.getByRole('button', {
    name: 'Actions for Billing sync',
  });
  await expect.element(actions).toBeVisible();
  actions.element().focus();
  const rotate = page.getByRole('menuitem', { name: 'Rotate' });
  await userEvent.keyboard('{Enter}');
  await expect.element(rotate).toHaveFocus();
  await userEvent.keyboard('{Escape}');
  await expect.element(actions).toHaveFocus();

  await userEvent.keyboard('{Enter}');
  // The menu only takes keys once it has the focus.
  await expect.element(rotate).toHaveFocus();
  await userEvent.keyboard('{End}');
  await expect
    .element(page.getByRole('menuitem', { name: 'Revoke' }))
    .toHaveFocus();
  await userEvent.keyboard('{Enter}');
  const dialog = page.getByRole('alertdialog');
  await expect.element(dialog).toBeVisible();
  await userEvent.keyboard('{Escape}');
  await expect.element(dialog).not.toBeInTheDocument();
  await expect
    .element(screen.getByRole('row', { name: /Billing sync/ }))
    .toMatchTextContent('Active');
});

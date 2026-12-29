import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import {
  expectAccessible,
  renderDashboard,
  startFresh,
} from '../renderDashboard';

startFresh();

test('tries an address out before saving it', async () => {
  const screen = await renderDashboard('settings/authentication');
  const metadata = screen.getByRole('textbox', { name: /^Metadata URL/ });
  await expect.element(screen.getByText('Verified').nth(1)).toBeVisible();
  await expect
    .element(screen.getByText(/^The certificate expires in 21 days/))
    .toBeVisible();
  await expectAccessible(screen.container);

  await userEvent.fill(metadata, 'https://meridian.okta.example/app/exk1/sso');
  await userEvent.tab();
  await expect
    .element(screen.getByText(/^The address returned 404/))
    .toBeVisible();

  // The server refuses it as well, also from another section.
  await userEvent.click(screen.getByRole('link', { name: 'General' }));
  await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));
  await expect
    .element(screen.getByText('The settings weren’t saved'))
    .toBeVisible();
  await expect.element(metadata).toHaveFocus();
  await expectAccessible(screen.container);

  await userEvent.fill(
    metadata,
    'https://meridian.okta.example/app/exk2/sso/saml/metadata',
  );
  await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));
  await expect.element(page.getByText('Settings saved')).toBeVisible();
});

test('locks the sync until the directory answers', async () => {
  const screen = await renderDashboard('settings/authentication');
  const sync = screen.getByRole('combobox', { name: 'Sync' });
  await expect.element(sync).toBeEnabled();

  await userEvent.fill(
    screen.getByRole('textbox', { name: /^SCIM base URL/ }),
    'https://meridian.okta.example/scim',
  );
  await expect.element(sync).toBeDisabled();
});

test('replaces the certificate with one from a file', async () => {
  const screen = await renderDashboard('settings/authentication');
  const upload = screen.getByLabelText('New certificate');

  await userEvent.upload(upload, new File(['hello'], 'notes.pem'));
  await expect
    .element(screen.getByText('notes.pem has no certificate in it.'))
    .toBeVisible();

  await userEvent.upload(
    upload,
    new File(['-----BEGIN CERTIFICATE-----'], 'meridian-2027.pem'),
  );
  await expect.element(screen.getByText('31 Aug 2027')).toBeVisible();
  await expect
    .element(screen.getByText(/^The certificate expires/))
    .not.toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));
  await expect.element(page.getByText('Settings saved')).toBeVisible();
});

test('enforces single sign-on only with a connected provider', async () => {
  const screen = await renderDashboard('settings/authentication');
  const enforce = screen.getByRole('switch', { name: /Enforce single/ });
  const save = screen.getByRole('button', { name: 'Save changes' });

  await userEvent.click(enforce);
  await userEvent.click(save);
  await expect.element(save).not.toBeInTheDocument();
  await userEvent.click(
    screen.getByRole('link', { name: 'API & integrations' }),
  );
  await userEvent.click(screen.getByRole('button', { name: 'Configure Okta' }));
  const disconnect = page.getByRole('button', { name: 'Disconnect' });
  await userEvent.click(disconnect);
  await userEvent.click(disconnect);
  await expect.element(disconnect).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole('link', { name: 'Authentication' }));
  await userEvent.click(enforce);
  await userEvent.click(save);
  await expect
    .element(screen.getByText('Connect Okta in API & integrations first.'))
    .toBeVisible();
});

import { afterEach, expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { ToastProvider } from 'cledger';
import { expectAccessible } from '../../src/test/accessibility';
import { App } from '../App';

afterEach(() => {
  window.location.hash = '';
});

function renderDashboard(screen: 'accounts' | 'support' | 'settings') {
  window.location.hash = `#/dashboard/${screen}`;
  return render(
    <ToastProvider>
      <App />
    </ToastProvider>,
  );
}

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
      .getByRole('dialog', { name: '1 account suspended' })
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

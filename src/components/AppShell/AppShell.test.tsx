import { useState } from 'react';
import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { AppShell, Breadcrumb, Button, PageHeader } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

const navigation = [
  {
    items: [
      { label: 'Overview', href: '/overview', icon: 'O' },
      { label: 'Accounts', href: '/accounts', icon: 'A' },
    ],
  },
  {
    label: 'Admin',
    items: [{ label: 'Settings', href: '/settings', icon: 'S' }],
  },
];

function App() {
  const [href, setHref] = useState('/overview');
  return (
    <AppShell
      name="Meridian"
      navigation={navigation}
      currentHref={href}
      onNavigate={setHref}
      breadcrumb={
        <Breadcrumb items={[{ label: 'Workspace' }, { label: href }]} />
      }
      tools="Q3 FY26"
    >
      <PageHeader
        title="Accounts"
        description="1,204 accounts"
        actions={<Button>Export CSV</Button>}
      />
    </AppShell>
  );
}

const width = (element: Element) => element.getBoundingClientRect().width;

test('shows labels and marks the current page', async () => {
  await page.viewport(1280, 800);
  const screen = await render(<App />);
  const nav = screen.getByRole('navigation', { name: 'Main' });
  const accounts = nav.getByRole('link', { name: 'Accounts' });

  expect(width(nav.element())).toBe(216);
  await accounts.click();
  await expect.element(accounts).toHaveAttribute('aria-current', 'page');
  await expect
    .element(nav.getByRole('link', { name: 'Overview' }))
    .not.toHaveAttribute('aria-current');
  await expectAccessible(screen.container);
});

test('collapses to icons, with the label as a tooltip', async () => {
  await page.viewport(1279, 800);
  const screen = await render(<App />);
  const nav = screen.getByRole('navigation', { name: 'Main' });
  const label = nav.getByText('Accounts').element();

  expect(width(nav.element())).toBe(56);
  expect(getComputedStyle(label).opacity).toBe('0');

  await nav.getByRole('link', { name: 'Accounts' }).hover();
  await expect.element(label).toHaveStyle({ opacity: '1' });
  // Clear of the sidebar, so that it isn't over the icons.
  expect(label.getBoundingClientRect().left).toBe(60);
  await expectAccessible(screen.container);
});

test('lets the keyboard skip the navigation', async () => {
  await page.viewport(1280, 800);
  const screen = await render(<App />);

  await userEvent.keyboard('{Tab}{Enter}');
  await expect.element(screen.getByRole('main')).toHaveFocus();
});

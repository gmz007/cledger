import { useState, type CSSProperties } from 'react';
import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { AppShell, Breadcrumb, Button, PageHeader } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';
import { showAsPrinted } from '../../test/print.js';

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
  const accounts = nav.getByRole('link', { name: 'Accounts' });
  const tooltip = () => document.querySelector('[aria-hidden][data-open]');

  expect(width(nav.element())).toBe(56);
  expect(tooltip()).toBeNull();

  await accounts.hover();
  await expect.poll(() => tooltip()?.textContent).toBe('Accounts');
  // Clear of the sidebar, so that it isn't over the icons.
  expect(tooltip()!.getBoundingClientRect().left).toBe(60);
  await expectAccessible(document.body);

  // It may cover something.
  await userEvent.keyboard('{Escape}');
  await expect.poll(tooltip).toBeNull();
});

test('has no tooltips while it shows the labels', async () => {
  await page.viewport(1280, 800);
  const screen = await render(<App />);

  await screen.getByRole('link', { name: 'Accounts' }).hover();
  await expect
    .poll(() => document.querySelector('[aria-hidden][data-open]'))
    .not.toBeNull();
  expect(
    document.querySelector('[aria-hidden][data-open]')!.checkVisibility(),
  ).toBe(false);
});

test('lets the keyboard skip the navigation', async () => {
  await page.viewport(1280, 800);
  const screen = await render(<App />);

  await userEvent.keyboard('{Tab}');
  const skip = screen.getByRole('button', { name: 'Skip to content' });
  const { left, top } = skip.element().getBoundingClientRect();
  // Nothing covers it.
  expect(document.elementFromPoint(left + 5, top + 15)).toBe(skip.element());

  await userEvent.keyboard('{Enter}');
  await expect.element(screen.getByRole('main')).toHaveFocus();
});

test('keeps a focused link in view in a sidebar taller than the window', async () => {
  await page.viewport(640, 400);
  const items = Array.from({ length: 21 }, (_, index) => ({
    label: `Page ${index + 1}`,
    href: `/${index + 1}`,
    icon: 'P',
  }));
  const screen = await render(
    <AppShell name="Meridian" navigation={[{ items }]}>
      <div style={{ height: 3000 }} />
    </AppShell>,
  );

  const last = screen.getByRole('link', { name: 'Page 21' }).element();
  (last as HTMLElement).focus();
  await expect
    .poll(() => last.getBoundingClientRect().bottom)
    .toBeLessThanOrEqual(400);
  expect(window.scrollY).toBe(0);
});

test('makes room for a bar above it', async () => {
  await page.viewport(1280, 400);
  const screen = await render(
    <div style={{ '--cl-app-shell-top': '40px' } as CSSProperties}>
      <div style={{ position: 'sticky', top: 0, height: 40 }} />
      <AppShell name="Meridian" navigation={navigation}>
        <div data-testid="content" />
      </AppShell>
    </div>,
  );
  const root = document.documentElement;
  // The bar and the shell fill the window together.
  expect(root.scrollHeight).toBe(400);

  screen
    .getByTestId('content')
    .element()
    .setAttribute('style', 'height: 3000px');
  window.scrollTo(0, 1000);
  const nav = screen.getByRole('navigation', { name: 'Main' }).element();
  await expect.poll(() => nav.getBoundingClientRect().top).toBe(40);
});

test('leaves the menu out on paper', async () => {
  const screen = await render(<App />);
  const menu = screen.getByRole('navigation', { name: 'Main' }).element();

  await showAsPrinted();

  await expect.element(menu).not.toBeVisible();
  await expect.element(screen.getByText('1,204 accounts')).toBeVisible();
});

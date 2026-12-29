import { useState } from 'react';
import { afterEach, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Panel, SubNav, Table } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

const items = [
  { label: 'General', href: '/settings/general' },
  { label: 'API keys', href: '/settings/api-keys' },
];

function Settings() {
  const [href, setHref] = useState('/settings/general');
  return (
    <SubNav
      label="Settings"
      items={items}
      currentHref={href}
      onNavigate={setHref}
    >
      <p>Showing {href}</p>
    </SubNav>
  );
}

afterEach(() => page.viewport(1280, 800));

test('marks the current item and opens another', async () => {
  const screen = await render(<Settings />);
  const menu = screen.getByRole('navigation', { name: 'Settings' });
  const general = menu.getByRole('link', { name: 'General' });
  const keys = menu.getByRole('link', { name: 'API keys' });

  await expect.element(general).toHaveAttribute('aria-current', 'page');
  await keys.click();
  await expect.element(keys).toHaveAttribute('aria-current', 'page');
  await expect.element(general).not.toHaveAttribute('aria-current');
  await expect
    .element(screen.getByText('Showing /settings/api-keys'))
    .toBeVisible();
  await expectAccessible(screen.container);
});

test('goes above the section in a narrow window', async () => {
  const screen = await render(<Settings />);
  const menu = screen.getByRole('navigation').element();
  const section = screen.getByText(/Showing/).element();

  await page.viewport(1280, 800);
  expect(menu.getBoundingClientRect().right).toBeLessThan(
    section.getBoundingClientRect().left,
  );
  await page.viewport(600, 800);
  expect(menu.getBoundingClientRect().bottom).toBeLessThan(
    section.getBoundingClientRect().top,
  );
});

test('draws the line of the current item beside a column and below a row', async () => {
  const screen = await render(<Settings />);
  const current = screen.getByRole('link', { name: 'General' }).element();
  const line = () => getComputedStyle(current).borderWidth;

  await page.viewport(1280, 800);
  expect(line()).toBe('0px 0px 0px 2px');
  await page.viewport(600, 800);
  expect(line()).toBe('0px 0px 2px');
});

test('spaces out its panels and lets a wide table scroll', async () => {
  await page.viewport(390, 800);
  const screen = await render(
    <SubNav label="Settings" items={items}>
      <Panel title="Rotation">Every 90 days</Panel>
      <Panel title="Keys" flush>
        <Table
          label="Keys"
          columns={[
            { key: 'name', title: 'Name', width: 400 },
            { key: 'scopes', title: 'Scopes', width: 400 },
          ]}
          data={[{ name: 'Billing sync', scopes: 'accounts:read' }]}
          rowKey={(key) => key.name}
        />
      </Panel>
    </SubNav>,
  );
  const rotation = screen.getByRole('region', { name: 'Rotation' }).element();
  const keys = screen.getByRole('region', { name: 'Keys' }).element();

  expect(
    keys.getBoundingClientRect().top - rotation.getBoundingClientRect().bottom,
  ).toBe(20);
  expect(document.documentElement.scrollWidth).toBe(390);
});

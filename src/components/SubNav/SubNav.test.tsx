import { useState } from 'react';
import { afterEach, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { SubNav } from 'cledger';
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

import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { StatTiles } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

const items = [
  { label: 'Active seats', value: '18,411', detail: '+412', trend: 'good' },
  { label: 'Open tickets', value: '237', detail: '+18', trend: 'bad' },
  { label: 'Uptime', value: '99.94%' },
] as const;

/** The top of each tile, to see which ones share a row. */
const tops = (container: Element) =>
  [...container.querySelectorAll('dt')].map(
    (label) => label.getBoundingClientRect().top,
  );

test('puts all tiles in one row', async () => {
  const screen = await render(
    <div style={{ width: 900 }}>
      <StatTiles items={items} />
    </div>,
  );

  expect(new Set(tops(screen.container)).size).toBe(1);
  await expectAccessible(screen.container);
});

test('goes two to a row in a narrow space, and fills the last row', async () => {
  const screen = await render(
    <div style={{ width: 400 }}>
      <StatTiles items={items} />
    </div>,
  );

  const [first, second, third] = tops(screen.container);
  expect(second).toBe(first);
  expect(third).toBeGreaterThan(first!);
  const lastTile = screen.container.querySelector('dl > :last-child')!;
  expect(lastTile.getBoundingClientRect().width).toBeCloseTo(398, 0);
});

test('has a width in a parent that is as wide as its content', async () => {
  const screen = await render(
    <div style={{ display: 'flex', width: 900 }}>
      <div>
        <StatTiles items={items} />
      </div>
    </div>,
  );

  const list = screen.container.querySelector('dl')!;
  expect(list.getBoundingClientRect().width).toBeGreaterThan(200);
});

test('gives a number that does not fit a row of its own', async () => {
  const screen = await render(
    <div style={{ width: 311 }}>
      <StatTiles
        items={[
          { label: 'Revenue', value: '$12,345,678.90' },
          { label: 'Accounts', value: '476' },
          { label: 'Open tickets', value: '18' },
        ]}
      />
    </div>,
  );

  const [revenue, accounts, tickets] = tops(screen.container);
  expect(accounts).toBeGreaterThan(revenue!);
  expect(tickets).toBe(accounts);
  const value = screen.getByText('$12,345,678.90').element();
  expect(value.scrollWidth).toBeLessThanOrEqual(value.clientWidth);
});

test('accepts two items with the same label', async () => {
  const logged = vi.spyOn(console, 'error');
  const screen = await render(
    <StatTiles
      items={[
        { label: 'Seats', value: '240' },
        { label: 'Seats', value: '310' },
      ]}
    />,
  );

  await expect.element(screen.getByText('310')).toBeVisible();
  // React warns about keys that aren't unique.
  expect(logged).not.toHaveBeenCalled();
  logged.mockRestore();
});

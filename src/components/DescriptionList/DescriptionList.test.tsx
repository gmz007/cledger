import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { DescriptionList, Skeleton } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

const account = [
  { label: 'ID', value: 'ACC-4471', mono: true },
  { label: 'Plan', value: 'Enterprise' },
  { label: 'Owner', value: <a href="#owner">J. Okafor</a> },
];

/** The left edge of each label, to see which ones share a column. */
const lefts = (container: Element) =>
  [...container.querySelectorAll('dt')].map(
    (label) => label.getBoundingClientRect().left,
  );

test('pairs each label with its value', async () => {
  const screen = await render(<DescriptionList items={account} />);

  const pairs = [...screen.container.querySelectorAll('dl > div')].map(
    (item) => [
      item.querySelector('dt')!.textContent,
      item.querySelector('dd')!.textContent,
    ],
  );
  expect(pairs).toEqual([
    ['ID', 'ACC-4471'],
    ['Plan', 'Enterprise'],
    ['Owner', 'J. Okafor'],
  ]);
  await expectAccessible(screen.container);
});

test('shows a dash for a missing value, but not for zero', async () => {
  const screen = await render(
    <DescriptionList
      items={[
        { label: 'Location', value: undefined },
        { label: 'Contact', value: '' },
        { label: 'Open tickets', value: 0 },
      ]}
    />,
  );

  const values = [...screen.container.querySelectorAll('dd')].map(
    (value) => value.textContent,
  );
  expect(values).toEqual(['—', '—', '0']);
});

test('uses as many columns as fit', async () => {
  const screen = await render(
    <div style={{ width: 428 }}>
      <DescriptionList items={account} />
    </div>,
  );
  expect(new Set(lefts(screen.container)).size).toBe(2);

  await screen.rerender(
    <div style={{ width: 250 }}>
      <DescriptionList items={account} />
    </div>,
  );
  expect(new Set(lefts(screen.container)).size).toBe(1);
});

test.for(['columns', 'rows'] as const)(
  'keeps its height in %s when a value replaces its skeleton',
  async (layout) => {
    const listWith = (value: React.ReactNode) => (
      <DescriptionList
        layout={layout}
        items={[{ label: 'Seats', value, mono: true }]}
      />
    );
    const screen = await render(listWith(<Skeleton width={96} />));
    const list = screen.container.querySelector('dl')!;
    const loadingHeight = list.getBoundingClientRect().height;

    await screen.rerender(listWith('1,840'));
    expect(list.getBoundingClientRect().height).toBe(loadingHeight);
  },
);

test('lines up the values of rows at the right, and wraps a long one', async () => {
  const screen = await render(
    <div style={{ width: 300 }}>
      <DescriptionList
        layout="rows"
        items={[
          { label: 'Reference', value: 'accounts.payable@halliwell.example' },
          { label: 'Total', value: '$212,520', mono: true, total: true },
        ]}
      />
    </div>,
  );

  const values = [...screen.container.querySelectorAll('dd')];
  const [first, last] = values.map((value) => value.getBoundingClientRect());
  expect(first!.right).toBe(last!.right);
  expect(first!.height).toBeGreaterThan(last!.height);
  const list = screen.container.querySelector('dl')!;
  expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
  await expectAccessible(screen.container);
});

test('keeps the value of a row beside the first line of its label', async () => {
  const screen = await render(
    <div style={{ width: 240 }}>
      <DescriptionList
        layout="rows"
        items={[
          { label: 'Price per seat and month', value: '× $24', mono: true },
        ]}
      />
    </div>,
  );

  const label = screen.container.querySelector('dt')!.getBoundingClientRect();
  const value = screen.container.querySelector('dd')!.getBoundingClientRect();
  expect(label.height).toBeGreaterThan(value.height);
  expect(Math.abs(value.top - label.top)).toBeLessThan(2);
});

test('accepts two items with the same label', async () => {
  const logged = vi.spyOn(console, 'error');
  const screen = await render(
    <DescriptionList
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

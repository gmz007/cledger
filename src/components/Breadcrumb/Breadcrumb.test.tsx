import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { Breadcrumb } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

test('links to the levels above and marks the current page', async () => {
  const onNavigate = vi.fn();
  const screen = await render(
    <Breadcrumb
      items={[
        { label: 'Workspace' },
        { label: 'Accounts', href: '/accounts' },
        { label: 'Halliwell Freight', href: '/accounts/4471' },
      ]}
      onNavigate={onNavigate}
    />,
  );

  await expect
    .element(screen.getByText('Halliwell Freight'))
    .toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('link').elements()).toHaveLength(1);

  await screen.getByRole('link', { name: 'Accounts' }).click();
  expect(onNavigate).toHaveBeenCalledWith('/accounts');
  await expectAccessible(screen.container);
});

test('has links that can be clicked over 28px', async () => {
  const screen = await render(
    <div style={{ padding: 20 }}>
      <Breadcrumb
        items={[{ label: 'Accounts', href: '/accounts' }, { label: 'Usage' }]}
      />
    </div>,
  );
  const link = screen.getByRole('link').element();
  const { left, top, height } = link.getBoundingClientRect();
  const isLinkAt = (y: number) =>
    document.elementFromPoint(left + 10, y) === link;

  expect(isLinkAt(top + height / 2 - 13)).toBe(true);
  expect(isLinkAt(top + height / 2 + 13)).toBe(true);
});

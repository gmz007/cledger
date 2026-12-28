import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { Badge, type BadgeStatus } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

test('is readable in every status', async () => {
  const statuses: BadgeStatus[] = [
    'success',
    'info',
    'warning',
    'error',
    'neutral',
    'draft',
  ];
  const screen = await render(
    <>
      {statuses.map((status) => (
        <Badge key={status} status={status}>
          Status {status}
        </Badge>
      ))}
    </>,
  );

  await expect.element(screen.getByText('Status draft')).toBeVisible();
  await expectAccessible(screen.container);
});

test('shortens a long text and shows it in full on hover', async () => {
  const screen = await render(
    <div style={{ width: 100 }}>
      <Badge>Overdue by 132 days</Badge>
    </div>,
  );
  const text = screen.getByText('Overdue by 132 days');
  const badge = text.element().parentElement!;
  expect(badge.getBoundingClientRect().width).toBe(100);

  await text.hover();

  await expect.element(text).toHaveAttribute('title', 'Overdue by 132 days');
});

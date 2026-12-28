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

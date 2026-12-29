import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { Button, EmptyState } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

test('says what belongs in an empty list', async () => {
  const screen = await render(
    <EmptyState
      title="No accounts yet"
      description="Add your first account, or import a CSV."
      actions={<Button>Add account</Button>}
    />,
  );

  await expect.element(screen.getByText('No accounts yet')).toBeVisible();
  await expect
    .element(screen.getByRole('button', { name: 'Add account' }))
    .toBeVisible();
  await expectAccessible(screen.container);
});

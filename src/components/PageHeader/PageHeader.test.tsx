import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { Button, PageHeader } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

test('names the page and holds its buttons', async () => {
  const screen = await render(
    <PageHeader
      title="Accounts"
      description="1,204 accounts"
      actions={<Button variant="primary">Add account</Button>}
    />,
  );

  await expect
    .element(screen.getByRole('heading', { level: 1, name: 'Accounts' }))
    .toBeVisible();
  await expect.element(screen.getByText('1,204 accounts')).toBeVisible();
  await expect
    .element(screen.getByRole('button', { name: 'Add account' }))
    .toBeVisible();
  await expectAccessible(screen.container);
});

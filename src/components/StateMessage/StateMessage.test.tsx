import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { Button, EmptyState, ErrorState } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

test('says what belongs in an empty list', async () => {
  const screen = await render(
    <EmptyState title="No accounts yet" actions={<Button>Add account</Button>}>
      Add your first account, or import a CSV.
    </EmptyState>,
  );

  await expect.element(screen.getByText('No accounts yet')).toBeVisible();
  await expect
    .element(screen.getByRole('button', { name: 'Add account' }))
    .toBeVisible();
  await expectAccessible(screen.container);
});

test('reads out an error, with its trace ID', async () => {
  const screen = await render(
    <ErrorState title="Couldn’t load accounts" trace="4f19c8ba">
      The request timed out after 30 seconds.
    </ErrorState>,
  );

  const alert = screen.getByRole('alert');
  await expect.element(alert).toMatchTextContent('timed out after 30 seconds');
  await expect.element(alert).toMatchTextContent('TRACE 4f19c8ba');
  await expectAccessible(screen.container);
});

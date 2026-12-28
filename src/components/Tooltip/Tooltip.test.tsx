import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Button, Tooltip } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

const button = (
  <Tooltip content="Copies the account ID">
    <Button>Copy</Button>
  </Tooltip>
);

test('opens on focus, describes the control and closes on Escape', async () => {
  const screen = await render(button);

  await userEvent.tab();

  await expect.element(screen.getByRole('tooltip')).toBeVisible();
  await expect
    .element(screen.getByRole('button'))
    .toHaveAccessibleDescription('Copies the account ID');
  await expectAccessible();

  await userEvent.keyboard('{Escape}');
  await expect.element(screen.getByRole('tooltip')).not.toBeInTheDocument();
});

test('opens on hover', async () => {
  const screen = await render(button);

  await screen.getByRole('button').hover();
  await expect.element(screen.getByRole('tooltip')).toBeVisible();

  await screen.getByRole('button').unhover();
  await expect.element(screen.getByRole('tooltip')).not.toBeInTheDocument();
});

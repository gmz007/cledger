import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Button, DropdownMenu, Tooltip } from 'cledger';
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

test('works on the button of a dropdown menu', async () => {
  const screen = await render(
    <DropdownMenu
      trigger={
        <Tooltip content="Rename or delete">
          <Button aria-label="Actions">⋯</Button>
        </Tooltip>
      }
      items={[{ label: 'Rename', onClick: () => {} }]}
    />,
  );
  const trigger = screen.getByRole('button', { name: 'Actions' });

  await userEvent.tab();
  await expect.element(screen.getByRole('tooltip')).toBeVisible();
  await trigger.click();
  await expect.element(screen.getByRole('menu')).toBeVisible();

  await userEvent.keyboard('{Escape}');
  await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
});

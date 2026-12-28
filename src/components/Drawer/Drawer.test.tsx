import { useState } from 'react';
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Button, Drawer, DropdownMenu, Field, Textarea } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

function Ticket({ height = 200 }: { height?: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open ticket</Button>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        description="TKT-20871"
        title="Sign-in fails after certificate rotation"
        footer={
          <DropdownMenu
            trigger={<Button>Snooze</Button>}
            items={[{ label: 'For an hour', onClick: () => setOpen(false) }]}
          />
        }
      >
        <div style={{ height }}>About 40 users are affected.</div>
        <Field label="Reply">
          <Textarea />
        </Field>
      </Drawer>
    </>
  );
}

test('works by keyboard alone', async () => {
  const screen = await render(<Ticket />);
  const opener = screen.getByRole('button', { name: 'Open ticket' });
  await userEvent.tab();
  await userEvent.keyboard('{Enter}');
  const drawer = screen.getByRole('dialog', { name: /Sign-in fails/ });
  await expect.element(drawer).toHaveAccessibleDescription('TKT-20871');
  await expect.element(screen.getByRole('textbox')).toHaveFocus();
  await expectAccessible();

  await userEvent.tab();
  await userEvent.keyboard('{Enter}');
  await expect
    .element(screen.getByRole('menuitem', { name: 'For an hour' }))
    .toHaveFocus();
  await userEvent.keyboard('{Escape}');
  await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
  await expect.element(drawer).toBeVisible();

  await userEvent.keyboard('{Escape}');
  await expect.element(drawer).not.toBeInTheDocument();
  await expect.element(opener).toHaveFocus();
});

test('keeps the title and actions in view while the content scrolls', async () => {
  const screen = await render(<Ticket height={3000} />);
  await screen.getByRole('button', { name: 'Open ticket' }).click();

  // Focus starts in the field, which is below 3000px of content.
  await expect.element(screen.getByRole('textbox')).toBeInViewport();
  await expect.element(screen.getByRole('heading')).toBeInViewport();
  await expect
    .element(screen.getByRole('button', { name: 'Snooze' }))
    .toBeInViewport();
});

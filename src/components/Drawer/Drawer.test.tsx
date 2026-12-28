import { useState } from 'react';
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import {
  Button,
  ConfirmDialog,
  Drawer,
  DropdownMenu,
  Field,
  Input,
  Textarea,
} from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

const scrimColor = 'rgba(26, 31, 38, 0.42)';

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

test('Tab never moves to a field hidden by the header or footer', async () => {
  const names = Array.from({ length: 30 }, (_, index) => `Field ${index + 1}`);
  const screen = await render(
    <Drawer open onClose={() => {}} title="Edit account" footer="Not saved yet">
      {names.map((name) => (
        <Field key={name} label={name}>
          <Input />
        </Field>
      ))}
    </Drawer>,
  );
  const header = screen.getByRole('heading').element();
  const footer = screen.getByText('Not saved yet').element();
  const expectInTheClear = async (name: string) => {
    const field = screen.getByRole('textbox', { name, exact: true });
    await expect.element(field).toHaveFocus();
    // Polls, because Safari scrolls just after it moves the focus.
    await expect
      .poll(() => {
        const { top, bottom } = field.element().getBoundingClientRect();
        return (
          top > header.getBoundingClientRect().bottom &&
          bottom < footer.getBoundingClientRect().top
        );
      })
      .toBe(true);
  };

  for (const name of names) {
    await expectInTheClear(name);
    if (name !== names.at(-1)) await userEvent.tab();
  }
  for (const name of [...names].reverse()) {
    await expectInTheClear(name);
    await userEvent.tab({ shift: true });
  }
});

test('a dialog opened from it dims the drawer too', async () => {
  const screen = await render(
    <Drawer open onClose={() => {}} title="Account">
      <ConfirmDialog
        open
        onClose={() => {}}
        onConfirm={() => {}}
        title="Delete account"
        confirmLabel="Delete"
      />
    </Drawer>,
  );
  await expect.element(screen.getByRole('alertdialog')).toBeVisible();

  const drawer = document.querySelector('[role="dialog"]')!;
  const { left, bottom } = drawer.getBoundingClientRect();
  const onTop = document.elementsFromPoint(left + 5, bottom - 5);
  const scrim = onTop.findIndex(
    (element) => getComputedStyle(element).backgroundColor === scrimColor,
  );
  expect(scrim).toBeGreaterThanOrEqual(0);
  expect(scrim).toBeLessThan(onTop.indexOf(drawer));
});

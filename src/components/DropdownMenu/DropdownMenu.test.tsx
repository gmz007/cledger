import { useState } from 'react';
import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Button, ConfirmDialog, DropdownMenu } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

const onRename = vi.fn();
const onArchive = vi.fn();
const onDelete = vi.fn();

const menu = (
  <DropdownMenu
    trigger={<Button>Actions</Button>}
    items={[
      { label: 'Rename', onClick: onRename },
      { label: 'Archive', onClick: onArchive, disabled: true },
      { type: 'divider' },
      { label: 'Delete', onClick: onDelete, destructive: true },
    ]}
  />
);

test('runs an item by keyboard and gives focus back', async () => {
  const screen = await render(menu);
  await userEvent.tab();
  await userEvent.keyboard('{Enter}');
  await expect
    .element(screen.getByRole('menuitem', { name: 'Rename' }))
    .toHaveFocus();
  await expectAccessible();

  // The first letters jump to an item.
  await userEvent.keyboard('del');
  await expect
    .element(screen.getByRole('menuitem', { name: 'Delete' }))
    .toHaveFocus();
  await userEvent.keyboard('{Enter}');

  expect(onDelete).toHaveBeenCalledOnce();
  await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
  await expect.element(screen.getByRole('button')).toHaveFocus();
});

test('does nothing on a disabled item', async () => {
  const screen = await render(menu);
  await screen.getByRole('button').click();

  await screen
    .getByRole('menuitem', { name: 'Archive' })
    .click({ force: true });

  expect(onArchive).not.toHaveBeenCalled();
  await expect.element(screen.getByRole('menu')).toBeVisible();
});

test('an item can open a dialog, which gives focus back to the button', async () => {
  function Actions() {
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);
    return (
      <>
        <DropdownMenu
          trigger={<Button>Actions</Button>}
          items={[{ label: 'Delete', onClick: () => setOpen(true) }]}
        />
        <ConfirmDialog
          open={open}
          onClose={close}
          onConfirm={close}
          title="Delete account"
          confirmText="Acme"
          confirmLabel="Delete"
        />
      </>
    );
  }
  const screen = await render(<Actions />);
  await screen.getByRole('button').click();
  await screen.getByRole('menuitem').click();
  await expect.element(screen.getByRole('textbox')).toHaveFocus();

  await userEvent.keyboard('{Escape}');

  await expect.element(screen.getByRole('alertdialog')).not.toBeInTheDocument();
  await expect
    .element(screen.getByRole('button', { name: 'Actions' }))
    .toHaveFocus();
});

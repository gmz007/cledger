import { useState } from 'react';
import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Button, ConfirmDialog, type ConfirmDialogProps } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

const onConfirm = vi.fn();
const onOuterSubmit = vi.fn();

function DeleteAccount(props: Partial<ConfirmDialogProps>) {
  const [open, setOpen] = useState(false);
  return (
    <form onSubmit={onOuterSubmit}>
      <Button onClick={() => setOpen(true)}>Delete</Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => {
          onConfirm();
          setOpen(false);
        }}
        title="Delete account"
        description="ACC-4471 · Halliwell Freight"
        warning={{ title: 'This cannot be undone' }}
        impact={{
          title: 'Will be deleted',
          items: [{ label: 'API keys', value: 4 }],
        }}
        confirmLabel="Delete account"
        {...props}
      />
    </form>
  );
}

test('confirms by keyboard only once the text matches', async () => {
  onConfirm.mockClear();
  onOuterSubmit.mockClear();
  const screen = await render(<DeleteAccount textToType="Halliwell" />);
  await screen.getByRole('button', { name: 'Delete' }).click();
  const input = screen.getByRole('textbox');
  const confirm = screen.getByRole('button', { name: 'Delete account' });
  await expect.element(input).toHaveFocus();
  await expectAccessible();

  await userEvent.keyboard('halliwell{Enter}');
  await expect.element(confirm).toBeDisabled();
  expect(onConfirm).not.toHaveBeenCalled();

  await input.fill('Halliwell');
  await expect.element(confirm).toBeEnabled();
  await userEvent.keyboard('{Enter}');

  await expect.element(screen.getByRole('alertdialog')).not.toBeInTheDocument();
  expect(onConfirm).toHaveBeenCalledOnce();
  expect(onOuterSubmit).not.toHaveBeenCalled();

  await screen.getByRole('button', { name: 'Delete' }).click();
  await expect.element(input).toHaveValue('');
});

test('without text to type, confirms from the button', async () => {
  onConfirm.mockClear();
  const screen = await render(<DeleteAccount />);
  await screen.getByRole('button', { name: 'Delete' }).click();

  await screen.getByRole('button', { name: 'Delete account' }).click();

  expect(onConfirm).toHaveBeenCalledOnce();
});

test('stays open on a click outside and closes from Cancel', async () => {
  const screen = await render(<DeleteAccount confirmDisabled />);
  await screen.getByRole('button', { name: 'Delete' }).click();
  const dialog = screen.getByRole('alertdialog');
  await expect
    .element(screen.getByRole('button', { name: 'Delete account' }))
    .toBeDisabled();

  await userEvent.click(document.body, {
    position: { x: 5, y: 5 },
    force: true,
  });
  await expect.element(dialog).toBeVisible();

  await screen.getByRole('button', { name: 'Cancel' }).click();
  await expect.element(dialog).not.toBeInTheDocument();
});

test('confirms only once while the action is running', async () => {
  onConfirm.mockClear();
  const screen = await render(<DeleteAccount confirmLoading />);
  await screen.getByRole('button', { name: 'Delete' }).click();
  const confirm = screen.getByRole('button', { name: 'Delete account' });

  await expect.element(confirm).toHaveAttribute('aria-busy', 'true');
  await confirm.click({ force: true });
  expect(onConfirm).not.toHaveBeenCalled();
});

test('keeps the focus on the confirm button while the action is running', async () => {
  onConfirm.mockClear();
  function RevokeKey() {
    const [running, setRunning] = useState(false);
    return (
      <DeleteAccount
        confirmLoading={running}
        onConfirm={() => {
          onConfirm();
          setRunning(true);
        }}
      />
    );
  }
  const screen = await render(<RevokeKey />);
  await screen.getByRole('button', { name: 'Delete' }).click();
  const confirm = screen.getByRole('button', { name: 'Delete account' });
  await confirm.click();

  await expect.element(confirm).toHaveAttribute('aria-busy', 'true');
  await expect.element(confirm).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  expect(onConfirm).toHaveBeenCalledOnce();

  // The person can still leave.
  await userEvent.keyboard('{Escape}');
  await expect.element(screen.getByRole('alertdialog')).not.toBeInTheDocument();
});

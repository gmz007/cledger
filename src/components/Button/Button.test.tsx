import { createRef } from 'react';
import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Button, DropdownMenu } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

test('has no accessibility violations in any variant', async () => {
  const { container } = await render(
    <>
      <Button variant="primary">Save changes</Button>
      <Button>Cancel</Button>
      <Button variant="destructive">Delete account</Button>
      <Button variant="text">Saved views</Button>
      <Button disabled>Export CSV</Button>
    </>,
  );

  await expectAccessible(container);
});

test('works with the keyboard', async () => {
  const onClick = vi.fn();
  const screen = await render(<Button onClick={onClick}>Save</Button>);
  const button = screen.getByRole('button', { name: 'Save' });

  await userEvent.tab();
  await expect.element(button).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await userEvent.keyboard(' ');

  expect(onClick).toHaveBeenCalledTimes(2);
});

test('shows the focus border even under the pointer', async () => {
  const screen = await render(<Button>Save</Button>);

  await screen.getByRole('button').hover();
  await userEvent.tab();

  // Polls, because the colour fades in.
  await expect
    .poll(
      () => getComputedStyle(screen.getByRole('button').element()).borderColor,
    )
    // rgb(74, 111, 153), as the browser writes a colour it works out.
    .toBe('color(xyz-d65 0.142573 0.151232 0.323016)');
});

test('ignores clicks while disabled', async () => {
  const onClick = vi.fn();
  const screen = await render(
    <Button disabled onClick={onClick}>
      Save
    </Button>,
  );

  await screen.getByRole('button').click({ force: true });

  expect(onClick).not.toHaveBeenCalled();
});

test('submits a form only when asked to', async () => {
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
  const screen = await render(
    <form onSubmit={onSubmit}>
      <Button>Cancel</Button>
      <Button type="submit">Save</Button>
    </form>,
  );

  await screen.getByRole('button', { name: 'Cancel' }).click();
  expect(onSubmit).not.toHaveBeenCalled();

  await screen.getByRole('button', { name: 'Save' }).click();
  expect(onSubmit).toHaveBeenCalledOnce();
});

test('passes its ref, class name and other attributes to the button', async () => {
  const ref = createRef<HTMLButtonElement>();
  const screen = await render(
    <Button ref={ref} className="wide" aria-describedby="hint">
      Save
    </Button>,
  );
  const button = screen.getByRole('button').element();

  expect(ref.current).toBe(button);
  expect(button).toHaveClass('wide');
  expect(button).toHaveAttribute('aria-describedby', 'hint');
});

test('keeps the focus when it is disabled by its own click', async () => {
  const onClick = vi.fn();
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
  const form = (disabled: boolean) => (
    <form onSubmit={onSubmit}>
      <Button type="submit" disabled={disabled} onClick={onClick}>
        Send
      </Button>
      <Button>Next</Button>
    </form>
  );
  const screen = await render(form(false));
  const button = screen.getByRole('button', { name: 'Send' });
  await userEvent.tab();
  await userEvent.keyboard('{Enter}');
  await screen.rerender(form(true));

  await expect.element(button).toHaveFocus();
  await expect.element(button).toHaveAttribute('aria-disabled', 'true');
  await userEvent.keyboard('{Enter}');
  expect(onClick).toHaveBeenCalledOnce();
  expect(onSubmit).toHaveBeenCalledOnce();

  // Without the focus it is disabled like any other.
  await userEvent.tab();
  await expect
    .element(screen.getByRole('button', { name: 'Next' }))
    .toHaveFocus();
  expect(button.element()).toHaveProperty('disabled', true);
});

test('opens no menu while it keeps the focus', async () => {
  const onClick = vi.fn();
  const menu = (disabled: boolean) => (
    <div onClick={onClick}>
      <DropdownMenu
        trigger={<Button disabled={disabled}>Snooze</Button>}
        items={[{ label: 'For an hour', onClick: vi.fn() }]}
      />
    </div>
  );
  const screen = await render(menu(false));
  const button = screen.getByRole('button', { name: 'Snooze' });
  await userEvent.tab();
  await screen.rerender(menu(true));

  await button.click({ force: true });
  await userEvent.keyboard('{ArrowDown}');
  await userEvent.keyboard('{Enter}');
  await expect.element(button).toHaveFocus();
  await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
  expect(onClick).not.toHaveBeenCalled();
});

test('keeps the focus when the person leaves the window', async () => {
  const screen = await render(<Button>Send</Button>);
  const button = screen.getByRole('button');
  await userEvent.tab();
  await screen.rerender(<Button disabled>Send</Button>);

  // The browser sends this while the button stays the active element.
  button.element().dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
  await new Promise(requestAnimationFrame);
  await expect.element(button).toHaveAttribute('aria-disabled', 'true');
  await expect.element(button).toHaveFocus();
});

test('blocks clicks while loading, and keeps its name, width and focus', async () => {
  const onClick = vi.fn();
  const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
  const form = (loading: boolean) => (
    <form onSubmit={onSubmit}>
      <input aria-label="Name" />
      <Button
        type="submit"
        variant="primary"
        loading={loading}
        onClick={onClick}
      >
        Save changes
      </Button>
    </form>
  );
  const screen = await render(form(false));
  const button = screen.getByRole('button', { name: 'Save changes' });
  const { width } = button.element().getBoundingClientRect();
  await button.click();
  await screen.rerender(form(true));

  await expect.element(button).toHaveAttribute('aria-busy', 'true');
  await expect.element(button).toHaveFocus();
  expect(button.element().getBoundingClientRect().width).toBe(width);
  await expectAccessible(screen.container);

  await userEvent.keyboard('{Enter}');
  // Enter in a field presses the button too.
  await screen.getByRole('textbox').click();
  await userEvent.keyboard('{Enter}');
  expect(onClick).toHaveBeenCalledOnce();
  expect(onSubmit).toHaveBeenCalledOnce();

  // It can still be reached.
  await userEvent.tab();
  await expect.element(button).toHaveFocus();
});

test('keeps the focus from start to end of loading, and works again', async () => {
  const onClick = vi.fn();
  const save = (loading: boolean) => (
    <Button loading={loading} onClick={onClick}>
      Save
    </Button>
  );
  const screen = await render(save(false));
  const button = screen.getByRole('button', { name: 'Save' });
  await userEvent.tab();
  await screen.rerender(save(true));
  await userEvent.keyboard('{Enter}');
  await userEvent.keyboard(' ');
  expect(onClick).not.toHaveBeenCalled();

  await screen.rerender(save(false));
  await expect.element(button).toHaveFocus();
  await expect.element(button).not.toHaveAttribute('aria-busy');
  await expect.element(button).not.toHaveAttribute('aria-disabled');
  await userEvent.keyboard('{Enter}');
  expect(onClick).toHaveBeenCalledOnce();
});

test('keeps the focus when loading ends and it is disabled', async () => {
  const screen = await render(<Button loading>Save</Button>);
  const button = screen.getByRole('button', { name: 'Save' });
  await userEvent.tab();
  await screen.rerender(<Button disabled>Save</Button>);

  await expect.element(button).toHaveFocus();
  await expect.element(button).toHaveAttribute('aria-disabled', 'true');
});

test('opens no menu while loading', async () => {
  const screen = await render(
    <DropdownMenu
      trigger={<Button loading>Snooze</Button>}
      items={[{ label: 'For an hour', onClick: vi.fn() }]}
    />,
  );
  await userEvent.tab();
  await userEvent.keyboard('{Enter}');
  await userEvent.keyboard('{ArrowDown}');
  await screen.getByRole('button').click({ force: true });

  await expect.element(screen.getByRole('menu')).not.toBeInTheDocument();
});

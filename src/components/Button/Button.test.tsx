import axe from 'axe-core';
import { createRef } from 'react';
import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Button } from 'cledger';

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

  const { violations } = await axe.run(container);

  expect(violations).toEqual([]);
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
    .toBe('rgb(74, 111, 153)');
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

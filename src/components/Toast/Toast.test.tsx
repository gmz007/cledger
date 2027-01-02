import { afterEach, expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render, type RenderResult } from 'vitest-browser-react';
import {
  Button,
  Drawer,
  ToastProvider,
  useToast,
  type ToastOptions,
} from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

function ShowButtons({ toasts }: { toasts: ToastOptions[] }) {
  const toast = useToast();
  return toasts.map((options, index) => (
    <Button key={index} onClick={() => toast.show(options)}>
      Show {index + 1}
    </Button>
  ));
}

const renderToasts = (...toasts: ToastOptions[]) =>
  render(
    <ToastProvider>
      <ShowButtons toasts={toasts} />
    </ToastProvider>,
  );

// Base UI reads errors out through a separate alert, and hides the toast from
// screen readers until it has focus, so that it isn't read twice.
const getError = (screen: RenderResult, name?: string) =>
  screen.getByRole('alertdialog', { name, includeHidden: true });

afterEach(() => {
  vi.useRealTimers();
});

test('shows a message whose action runs and closes it', async () => {
  const onClick = vi.fn();
  const screen = await renderToasts({
    status: 'success',
    title: 'Billing run completed',
    description: '476 invoices issued.',
    meta: '09:04',
    actions: [{ label: 'View statements', onClick }],
  });
  await screen.getByRole('button', { name: 'Show 1' }).click();
  const toast = screen.getByRole('dialog', { name: 'Billing run completed' });
  await expect
    .element(toast)
    .toHaveAccessibleDescription('476 invoices issued.');
  await expectAccessible();

  // F6 is the way to reach toasts by keyboard.
  await userEvent.keyboard('{F6}');
  await userEvent.tab();
  await userEvent.tab();
  await expect
    .element(screen.getByRole('button', { name: 'View statements' }))
    .toHaveFocus();
  await userEvent.keyboard('{Enter}');

  expect(onClick).toHaveBeenCalledOnce();
  await expect.element(toast).not.toBeInTheDocument();
});

test('messages leave after 6 seconds, but not errors or those with actions', async () => {
  const screen = await renderToasts(
    { status: 'error', title: 'Payment retry failed' },
    { status: 'info', title: 'Export queued' },
    { title: 'Account suspended', actions: [{ label: 'Undo', onClick() {} }] },
  );
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  for (const name of ['Show 1', 'Show 2', 'Show 3']) {
    (
      screen.getByRole('button', { name }).element() as HTMLButtonElement
    ).click();
  }
  await vi.advanceTimersByTimeAsync(5000);
  expect(document.body.textContent).toContain('Export queued');

  await vi.advanceTimersByTimeAsync(2000);
  vi.useRealTimers();

  await expect
    .element(screen.getByRole('dialog', { name: 'Export queued' }))
    .not.toBeInTheDocument();
  await expect
    .element(screen.getByRole('dialog', { name: 'Account suspended' }))
    .toBeVisible();
  const error = getError(screen, 'Payment retry failed');
  await expect.element(error).toBeVisible();
  await error
    .getByRole('button', { name: 'Close', includeHidden: true })
    .click();
  await expect.element(error).not.toBeInTheDocument();
});

test('shows the latest three, newest on top', async () => {
  const screen = await renderToasts(
    ...['One', 'Two', 'Three', 'Four'].map((title): ToastOptions => ({
      status: 'error',
      title,
    })),
  );
  for (const number of [1, 2, 3, 4]) {
    await screen.getByRole('button', { name: `Show ${number}` }).click();
  }
  const titles = () =>
    getError(screen)
      .elements()
      .filter((toast) => toast.checkVisibility())
      .map((toast) => toast.querySelector('h2')!.textContent);
  await expect.poll(titles).toEqual(['Four', 'Three', 'Two']);

  await getError(screen, 'Three')
    .getByRole('button', { name: 'Close', includeHidden: true })
    .click();

  await expect.poll(titles).toEqual(['Four', 'Two', 'One']);
});

test('replaces a toast shown with the same ID', async () => {
  const screen = await renderToasts(
    {
      id: 'seats',
      title: 'Provisioning 40 seats',
      description: 'About 20 seconds left.',
      meta: '28 of 40',
    },
    { id: 'seats', title: '40 seats ready', status: 'success' },
  );

  await screen.getByRole('button', { name: 'Show 1' }).click();
  await expect.element(screen.getByText('28 of 40')).toBeVisible();
  await screen.getByRole('button', { name: 'Show 2' }).click();

  await expect
    .element(screen.getByRole('dialog', { name: '40 seats ready' }))
    .toBeVisible();
  expect(screen.getByRole('dialog').elements()).toHaveLength(1);
  await expect.element(screen.getByText('28 of 40')).not.toBeInTheDocument();
  await expect
    .element(screen.getByText('About 20 seconds left.'))
    .not.toBeInTheDocument();
});

test('its buttons can be clicked over a height of 28px', async () => {
  const screen = await renderToasts({
    title: 'Billing run failed',
    description: '3 of 240 invoices weren’t sent.',
    actions: [{ label: 'Retry now', onClick: () => {} }],
  });
  await screen.getByRole('button', { name: 'Show 1' }).click();

  for (const name of ['Retry now', 'Close']) {
    const button = screen
      .getByRole('button', { name, includeHidden: true })
      .element();
    const { left, top, width, height } = button.getBoundingClientRect();
    const middle = top + height / 2;
    for (const y of [middle - 13, middle + 13]) {
      expect(document.elementFromPoint(left + width / 2, y)).toBe(button);
    }
  }
});

test('keeps the close button on the screen beside a long name', async () => {
  const screen = await renderToasts({
    status: 'error',
    title: 'reconciliation_export_2026_09_halliwell_freight_final.csv',
    description: 'The export failed.',
  });
  await screen.getByRole('button', { name: 'Show 1' }).click();
  const toast = getError(screen);
  await expect.element(toast).toBeVisible();

  const close = toast.getByRole('button', {
    name: 'Close',
    includeHidden: true,
  });
  expect(close.element().getBoundingClientRect().right).toBeLessThan(
    toast.element().getBoundingClientRect().right,
  );
});

test('can be used while a drawer is open, which stays open', async () => {
  const onClick = vi.fn();
  function Reply() {
    const toast = useToast();
    return (
      <Drawer
        open
        onClose={onClose}
        title="Ticket"
        footer={
          <Button
            onClick={() =>
              toast.show({
                title: 'Reply sent',
                actions: [{ label: 'Undo', onClick }],
              })
            }
          >
            Send
          </Button>
        }
      />
    );
  }
  const onClose = vi.fn();
  const screen = await render(
    <ToastProvider>
      <Reply />
    </ToastProvider>,
  );
  const send = screen.getByRole('button', { name: 'Send' });
  await send.click();
  const undo = screen.getByRole('button', {
    name: 'Undo',
    includeHidden: true,
  });
  await expect.element(undo).toBeVisible();

  // The toast doesn't cover the button that showed it.
  await send.click();
  await undo.first().click();
  expect(onClick).toHaveBeenCalledOnce();
  expect(onClose).not.toHaveBeenCalled();
});

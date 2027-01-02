import { useState } from 'react';
import { expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import {
  AppShell,
  Button,
  Field,
  Input,
  SaveBar,
  ToastProvider,
  useToast,
} from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

const saved = 'Meridian';

/** A page with more fields than fit in the window. */
function App() {
  const [name, setName] = useState(saved);
  const toast = useToast();

  return (
    <AppShell name="Meridian" navigation={[]}>
      <Field label="Name">
        <Input value={name} onChange={(event) => setName(event.target.value)} />
      </Field>
      {Array.from({ length: 30 }, (_, index) => (
        <Field key={index} label={`Field ${index + 1}`}>
          <Input />
        </Field>
      ))}
      {name !== saved && (
        <SaveBar
          description="1 setting"
          actions={
            <>
              <Button onClick={() => toast.show({ title: 'Copied' })}>
                Copy
              </Button>
              <Button onClick={() => setName(saved)}>Discard</Button>
              <Button variant="primary">Save and close this page</Button>
            </>
          }
        />
      )}
    </AppShell>
  );
}

const renderApp = () =>
  render(
    <ToastProvider>
      <App />
    </ToastProvider>,
  );

test('stays in view while there are unsaved changes', async () => {
  await page.viewport(1280, 500);
  const screen = await renderApp();
  const bar = screen.getByRole('group', { name: 'Unsaved changes' });
  await expect.element(bar).not.toBeInTheDocument();

  await userEvent.fill(screen.getByRole('textbox', { name: 'Name' }), 'Acme');
  await expect
    .element(screen.getByRole('status'))
    .toMatchTextContent('Unsaved changes 1 setting');
  expect(bar.element().getBoundingClientRect().bottom).toBe(500);
  await expectAccessible(screen.container);

  await screen.getByRole('button', { name: 'Discard' }).click();
  await expect.element(bar).not.toBeInTheDocument();
});

// The last one is a window of 1280 by 1024 at 400% zoom.
test.each([
  [1280, 500],
  [390, 500],
  [320, 256],
])(
  'covers neither a focused field nor a toast at %i by %i',
  async (width, height) => {
    await page.viewport(width, height);
    const screen = await renderApp();
    await userEvent.fill(screen.getByRole('textbox', { name: 'Name' }), 'Acme');
    const bar = screen.getByRole('group', { name: 'Unsaved changes' });
    await expect.element(bar).toBeVisible();
    const top = () => bar.element().getBoundingClientRect().top;

    // Goes past the end of the window.
    for (let index = 0; index < 10; index++) {
      await userEvent.tab();
      // Polls, because Safari scrolls just after it moves the focus.
      await expect
        .poll(() => document.activeElement!.getBoundingClientRect().bottom)
        .toBeLessThanOrEqual(top());
    }
    expect(window.scrollY).toBeGreaterThan(0);

    await screen.getByRole('button', { name: 'Copy' }).click();
    const toast = screen.getByRole('dialog', { name: 'Copied' });
    await expect.element(toast).toBeVisible();
    expect(toast.element().getBoundingClientRect().bottom).toBeLessThan(top());
  },
);

test('gives the focus back to the field when it leaves', async () => {
  const screen = await renderApp();
  await userEvent.fill(screen.getByRole('textbox', { name: 'Name' }), 'Acme');
  const lastField = screen.getByRole('textbox', { name: 'Field 30' });
  await lastField.click();

  await userEvent.tab();
  await userEvent.tab();
  await expect
    .element(screen.getByRole('button', { name: 'Discard' }))
    .toHaveFocus();
  await userEvent.keyboard('{Enter}');

  await expect.element(lastField).toHaveFocus();
});

test('saves on the first click when leaving a field shows an error', async () => {
  const onSave = vi.fn();
  function ShortForm() {
    const [left, setLeft] = useState(false);
    return (
      <>
        <Field label="Name" error={left && 'Enter a name.'}>
          <Input onBlur={() => setLeft(true)} />
        </Field>
        <SaveBar actions={<Button onClick={onSave}>Save changes</Button>} />
      </>
    );
  }
  await page.viewport(1280, 500);
  const screen = await render(<ShortForm />);

  await screen.getByRole('textbox').click();
  await screen.getByRole('button', { name: 'Save changes' }).click();
  expect(onSave).toHaveBeenCalledOnce();
});

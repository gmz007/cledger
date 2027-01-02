import { createRef } from 'react';
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Input } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

test('takes typing, a ref and the usual attributes', async () => {
  const ref = createRef<HTMLInputElement>();
  const screen = await render(
    <Input ref={ref} aria-label="Search" maxLength={5} success="Verified" />,
  );

  await screen.getByRole('textbox').fill('Acme');

  expect(ref.current!.value).toBe('Acme');
  expect(ref.current!.maxLength).toBe(5);
  await expect
    .element(screen.getByRole('status'))
    .toHaveTextContent('Verified');
  await expectAccessible(screen.container);
});

test('a long success note sits beside the value', async () => {
  const screen = await render(
    <div style={{ width: 240 }}>
      <Input
        aria-label="Entity ID"
        defaultValue="urn:meridian:sp:prod"
        success="Verified against the provider a moment ago"
      />
    </div>,
  );
  const input = screen.getByRole('textbox').element().getBoundingClientRect();
  const note = screen.getByRole('status').element().getBoundingClientRect();

  expect(input.right).toBeLessThanOrEqual(note.left);
  expect(input.width).toBeGreaterThan(80);
});

test('keeps the success border under the pointer', async () => {
  const screen = await render(<Input aria-label="ID" success="Verified" />);
  const input = screen.getByRole('textbox');

  await input.hover();

  const box = input.element().parentElement!;
  await expect
    .poll(() => getComputedStyle(box).borderColor)
    .toBe('rgb(74, 124, 89)');
});

test('takes focus from a click near its edge or on the note', async () => {
  const screen = await render(
    <Input aria-label="ID" defaultValue="ACC-4471" success="Verified" />,
  );
  const input = screen.getByRole('textbox');
  const box = input.element().parentElement!;

  await userEvent.click(box, { position: { x: 5, y: 14 } });
  await expect.element(input).toHaveFocus();

  (input.element() as HTMLInputElement).blur();
  await screen.getByText('Verified').click();
  await expect.element(input).toHaveFocus();
  await userEvent.keyboard('0');
  await expect.element(input).toHaveValue('ACC-44710');
});

test('takes its width from style', async () => {
  const screen = await render(<Input aria-label="ID" style={{ width: 150 }} />);

  const box = screen.getByRole('textbox').element().parentElement!;
  expect(box.getBoundingClientRect().width).toBe(150);
});

test('shows a success note that is cut off in full on hover', async () => {
  const note = 'Verified against the provider a moment ago';
  const screen = await render(
    <div style={{ width: 200 }}>
      <Input aria-label="Entity ID" success={note} />
    </div>,
  );

  await screen.getByText(note).hover();
  await expect.element(screen.getByText(note)).toHaveAttribute('title', note);
});

import { createRef } from 'react';
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Field, Input, Select } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

test('connects the label and help text to the input', async () => {
  const screen = await render(
    <Field label="Work email" help="Used to sign in.">
      <Input />
    </Field>,
  );
  const input = screen.getByRole('textbox', { name: 'Work email' });

  await expect.element(input).toHaveAccessibleDescription('Used to sign in.');
  await expect.element(input).not.toHaveAttribute('aria-invalid');
  await expectAccessible(screen.container);
});

test('an error replaces the help text and marks the input as invalid', async () => {
  const screen = await render(
    <Field
      label="Work email"
      help="Used to sign in."
      error="Enter a full email address."
    >
      <Input defaultValue="ops@meridian" />
    </Field>,
  );
  const input = screen.getByRole('textbox');

  await expect.element(input).toHaveAttribute('aria-invalid', 'true');
  await expect
    .element(input)
    .toHaveAccessibleDescription('Enter a full email address.');
  await expectAccessible(screen.container);
});

test('fixing an error clears it', async () => {
  const field = (error?: string) => (
    <Field label="Work email" error={error}>
      <Input />
    </Field>
  );
  const screen = await render(field('Enter a full email address.'));

  await screen.rerender(field());

  const input = screen.getByRole('textbox');
  await expect.element(input).not.toHaveAttribute('aria-invalid');
  await expect.element(input).toHaveAccessibleDescription('');
});

test('a warning leaves the input valid', async () => {
  const screen = await render(
    <Field label="Certificate" warning="Expires in 21 days.">
      <Input />
    </Field>,
  );
  const input = screen.getByRole('textbox');

  await expect
    .element(input)
    .toHaveAccessibleDescription('Expires in 21 days.');
  await expect.element(input).not.toHaveAttribute('aria-invalid');
});

test('labels and marks a select the same way', async () => {
  const screen = await render(
    <Field label="Plan" error="Pick a plan.">
      <Select options={[{ value: 'growth', label: 'Growth' }]} />
    </Field>,
  );
  const select = screen.getByRole('combobox', { name: 'Plan' });

  await expect.element(select).toHaveAttribute('aria-invalid', 'true');
  await expect.element(select).toHaveAccessibleDescription('Pick a plan.');
  await expectAccessible(screen.container);
});

test('the input is a normal one: typing, refs and attributes', async () => {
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
});

test('says in the label that a field is required', async () => {
  const screen = await render(
    <Field label="Metadata URL" required>
      <Input />
    </Field>,
  );

  await expect
    .element(screen.getByRole('textbox'))
    .toHaveAccessibleName('Metadata URL Required');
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

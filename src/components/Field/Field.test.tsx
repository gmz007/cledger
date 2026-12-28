import { useState } from 'react';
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

test('a disabled fieldset greys out the controls and their labels', async () => {
  const screen = await render(
    <fieldset disabled>
      <Field label="Name">
        <Input />
      </Field>
      <Field label="Plan">
        <Select options={[{ value: 'growth', label: 'Growth' }]} />
      </Field>
    </fieldset>,
  );
  const colorOf = (element: Element) => getComputedStyle(element).color;
  const disabled = 'rgb(169, 176, 186)';

  const input = screen.getByRole('textbox', { name: 'Name' });
  const select = screen.getByRole('combobox', { name: 'Plan' });
  for (const part of [
    input,
    select,
    screen.getByText('Name'),
    screen.getByText('Plan'),
  ]) {
    await expect.poll(() => colorOf(part.element())).toBe(disabled);
  }
});

test('has an error read out once, when it appears', async () => {
  function Email() {
    const [value, setValue] = useState('');
    return (
      <Field
        label="Work email"
        error={value && !value.includes('@') && 'Enter a full email address.'}
      >
        <Input
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      </Field>
    );
  }
  const screen = await render(<Email />);
  // Screen readers read out what is added to this part of the page.
  const announcer = screen.container.querySelector('[aria-live=polite]')!;
  const announced: string[] = [];
  new MutationObserver((changes) => {
    announced.push(...changes.map(() => announcer.textContent!));
  }).observe(announcer, {
    childList: true,
    characterData: true,
    subtree: true,
  });

  await screen.getByRole('textbox').fill('o');
  await expect
    .element(screen.getByText('Enter a full email address.'))
    .toBeVisible();
  await userEvent.type(screen.getByRole('textbox'), 'ps');

  await expect.element(screen.getByRole('textbox')).toHaveValue('ops');
  expect(announced).toEqual(['Enter a full email address.']);
});

test('leaves no gap where an error would be', async () => {
  const screen = await render(
    <Field label="Work email">
      <Input />
    </Field>,
  );
  const input = screen.getByRole('textbox').element().parentElement!;
  const field = input.parentElement!;

  expect(field.getBoundingClientRect().bottom).toBe(
    input.getBoundingClientRect().bottom,
  );
});

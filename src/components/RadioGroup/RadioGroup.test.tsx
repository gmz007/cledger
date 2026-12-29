import { createRef, type FormEvent } from 'react';
import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Button, Field, RadioGroup } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

const plans = [
  { value: 'standard', label: 'Standard', help: 'Checklists and photos.' },
  { value: 'growth', label: 'Growth' },
  { value: 'legacy', label: 'Legacy', disabled: true },
  { value: 'enterprise', label: 'Enterprise' },
] as const;

test('picks an option by its label', async () => {
  const onChange = vi.fn();
  const screen = await render(
    <RadioGroup aria-label="Plan" options={plans} onChange={onChange} />,
  );
  const standard = screen.getByRole('radio', { name: 'Standard', exact: true });
  await expect.element(standard).not.toBeChecked();
  await expect
    .element(standard)
    .toHaveAccessibleDescription('Checklists and photos.');

  await screen.getByText('Standard').click();

  await expect.element(standard).toBeChecked();
  expect(onChange).toHaveBeenCalledExactlyOnceWith('standard');
  await expectAccessible(screen.container);
});

test('leaves the choice to an app that passes the value', async () => {
  const onChange = vi.fn();
  const group = (value: 'growth' | null) => (
    <RadioGroup
      aria-label="Plan"
      options={plans}
      value={value}
      onChange={onChange}
    />
  );
  const screen = await render(group('growth'));

  await screen.getByText('Enterprise').click();
  expect(onChange).toHaveBeenCalledExactlyOnceWith('enterprise');
  const growth = screen.getByRole('radio', { name: 'Growth' });
  await expect.element(growth).toBeChecked();

  await screen.rerender(group(null));
  await expect.element(growth).not.toBeChecked();
});

test('is one stop for Tab, and the arrow keys pick an option', async () => {
  const onBlur = vi.fn();
  const screen = await render(
    <>
      <RadioGroup
        aria-label="Plan"
        options={plans}
        defaultValue="growth"
        onBlur={onBlur}
      />
      <Button>Next</Button>
    </>,
  );

  await userEvent.tab();
  await expect
    .element(screen.getByRole('radio', { name: 'Growth' }))
    .toHaveFocus();
  // Skips the disabled option.
  await userEvent.keyboard('{ArrowDown}');
  const enterprise = screen.getByRole('radio', { name: 'Enterprise' });
  await expect.element(enterprise).toHaveFocus();
  await expect.element(enterprise).toBeChecked();
  expect(onBlur).not.toHaveBeenCalled();

  await userEvent.tab();
  await expect.element(screen.getByRole('button')).toHaveFocus();
  expect(onBlur).toHaveBeenCalledOnce();
});

test('does nothing on a disabled option', async () => {
  const onChange = vi.fn();
  const screen = await render(
    <RadioGroup aria-label="Plan" options={plans} onChange={onChange} />,
  );

  await screen.getByText('Legacy').click({ force: true });

  await expect
    .element(screen.getByRole('radio', { name: 'Legacy' }))
    .not.toBeChecked();
  expect(onChange).not.toHaveBeenCalled();
});

test('sends its value with a form, and goes back to the start on a reset', async () => {
  const screen = await render(
    <form data-testid="form">
      <RadioGroup
        aria-label="Plan"
        name="plan"
        options={plans}
        defaultValue="growth"
      />
      <Button type="reset">Reset</Button>
    </form>,
  );
  const form = screen.getByTestId('form').element() as HTMLFormElement;
  const plan = () => new FormData(form).getAll('plan');
  expect(plan()).toEqual(['growth']);

  await screen.getByText('Enterprise').click();
  await expect.poll(plan).toEqual(['enterprise']);

  await screen.getByRole('button', { name: 'Reset' }).click();
  await expect
    .element(screen.getByRole('radio', { name: 'Growth' }))
    .toBeChecked();
  await expect.poll(plan).toEqual(['growth']);
});

test('stops a form from being submitted without a required choice', async () => {
  const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
  const screen = await render(
    <form onSubmit={onSubmit}>
      <RadioGroup aria-label="Plan" name="plan" options={plans} required />
      <Button type="submit">Save</Button>
    </form>,
  );
  await expect.element(screen.getByRole('radiogroup')).toBeRequired();

  await screen.getByRole('button', { name: 'Save' }).click();
  expect(onSubmit).not.toHaveBeenCalled();
  await expect.element(screen.getByRole('radio').first()).toHaveFocus();

  // Firefox shows a message on top of the next option, so a click would miss it.
  // Moving on closes the message, which would cover the button as well.
  await userEvent.keyboard('{ArrowDown}');
  await expect
    .element(screen.getByRole('radio', { name: 'Growth' }))
    .toBeChecked();
  await screen.getByRole('button', { name: 'Save' }).click();
  await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
});

test('takes its label and error from a Field', async () => {
  const ref = createRef<HTMLDivElement>();
  const screen = await render(
    <Field label="Plan" error="Choose a plan.">
      <RadioGroup ref={ref} data-testid="plan" options={plans} />
    </Field>,
  );
  const group = screen.getByRole('radiogroup', { name: 'Plan' });

  await expect.element(group).toHaveAttribute('data-testid', 'plan');
  await expect.element(group).toHaveAttribute('aria-invalid', 'true');
  await expect.element(group).toHaveAccessibleDescription('Choose a plan.');
  expect(ref.current).toBe(group.element());
  await expect
    .element(screen.getByRole('radio', { name: 'Growth', exact: true }))
    .toBeVisible();
  await expectAccessible(screen.container);

  // The label names the group. It doesn't pick an option.
  await screen.getByText('Plan', { exact: true }).click();
  await expect.element(screen.getByRole('radio').first()).not.toBeChecked();
});

test('greys out the label of its Field only when every option is disabled', async () => {
  const field = (disabled: boolean) => (
    <fieldset disabled={disabled}>
      <Field label="Plan">
        <RadioGroup options={plans} />
      </Field>
    </fieldset>
  );
  const screen = await render(field(false));
  const label = screen.getByText('Plan', { exact: true }).element();
  expect(getComputedStyle(label).color).toBe('rgb(58, 64, 72)');

  await screen.rerender(field(true));

  expect(getComputedStyle(label).color).toBe('rgb(169, 176, 186)');
  await expect
    .element(screen.getByRole('radio', { name: 'Growth' }))
    .toBeDisabled();
});

test('keeps its error ring and the colour of its help while disabled', async () => {
  const screen = await render(
    <Field label="Plan" error="Your plan has ended.">
      <RadioGroup options={plans} disabled />
    </Field>,
  );
  const radio = screen.getByRole('radio').first().element();
  const help = screen.getByText('Checklists and photos.').element();

  expect(getComputedStyle(radio).boxShadow).toContain('rgba(164, 87, 60');
  expect(getComputedStyle(help).color).toBe('rgb(102, 111, 125)');
});

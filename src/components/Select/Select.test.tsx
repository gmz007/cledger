import { createRef, useState, type FormEvent } from 'react';
import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Button, Field, Input, Select } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

const plans = [
  { value: 'standard', label: 'Standard' },
  { value: 'growth', label: 'Growth' },
  { value: 'legacy', label: 'Legacy', disabled: true },
  { value: 'enterprise', label: 'Enterprise' },
] as const;

function PlanSelect({ onChange }: { onChange?: (plan: string) => void }) {
  const [plan, setPlan] = useState<(typeof plans)[number]['value'] | null>(
    null,
  );
  return (
    <Select
      aria-label="Plan"
      options={plans}
      value={plan}
      placeholder="Choose a plan"
      onChange={(next) => {
        setPlan(next);
        onChange?.(next);
      }}
    />
  );
}

test('picks an option with the mouse', async () => {
  const onChange = vi.fn();
  const screen = await render(<PlanSelect onChange={onChange} />);
  const select = screen.getByRole('combobox', { name: 'Plan' });
  await expect.element(select.getByText('Choose a plan')).toBeVisible();

  await select.click();
  await expectAccessible();
  await screen.getByRole('option', { name: 'Growth' }).click();

  expect(onChange).toHaveBeenCalledExactlyOnceWith('growth');
  await expect.element(select.getByText('Growth')).toBeVisible();
  await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
});

test('picks an option with the keyboard and returns focus', async () => {
  const onChange = vi.fn();
  const screen = await render(<PlanSelect onChange={onChange} />);
  const select = screen.getByRole('combobox');

  await userEvent.tab();
  await userEvent.keyboard('{Enter}');
  await expect.element(screen.getByRole('listbox')).toBeVisible();
  await userEvent.keyboard('ent');
  await userEvent.keyboard('{Enter}');

  expect(onChange).toHaveBeenCalledExactlyOnceWith('enterprise');
  await expect.element(select).toHaveFocus();
});

test('sends its value with a form', async () => {
  const screen = await render(
    <form data-testid="form">
      <Select
        aria-label="Plan"
        name="plan"
        options={plans}
        defaultValue="growth"
      />
    </form>,
  );

  const form = screen.getByTestId('form').element() as HTMLFormElement;

  expect(new FormData(form).get('plan')).toBe('growth');
});

test('does not open while disabled', async () => {
  const screen = await render(
    <Select aria-label="Plan" options={plans} disabled />,
  );

  await screen.getByRole('combobox').click({ force: true });

  await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
});

test('passes its ref and attributes to the control, also in a Field', async () => {
  const ref = createRef<HTMLButtonElement>();
  const screen = await render(
    <Field label="Plan">
      <Select ref={ref} id="plan" data-testid="plan" options={plans} />
    </Field>,
  );
  const select = screen.getByRole('combobox', { name: 'Plan' });

  await expect.element(select).toHaveAttribute('id', 'plan');
  await expect.element(select).toHaveAttribute('data-testid', 'plan');
  ref.current!.focus();
  await expect.element(select).toHaveFocus();
});

test('calls onBlur on leaving it, but not on opening the list', async () => {
  const onBlur = vi.fn();
  const screen = await render(
    <>
      <Select aria-label="Plan" options={plans} onBlur={onBlur} />
      <Button>Next</Button>
    </>,
  );

  await screen.getByRole('combobox').click();
  await screen.getByRole('option', { name: 'Growth' }).click();
  await expect.element(screen.getByRole('combobox')).toHaveFocus();
  expect(onBlur).not.toHaveBeenCalled();

  await userEvent.tab();
  await expect
    .element(screen.getByRole('button', { name: 'Next' }))
    .toHaveFocus();
  await expect.poll(() => onBlur.mock.calls.length).toBe(1);
});

test('calls onBlur once on leaving with Tab from the open list', async () => {
  const onBlur = vi.fn();
  const screen = await render(
    <>
      <Button>Previous</Button>
      <Select aria-label="Plan" options={plans} onBlur={onBlur} />
      <Button>Next</Button>
    </>,
  );
  const select = screen.getByRole('combobox');
  const list = screen.getByRole('listbox');

  (select.element() as HTMLElement).focus();
  await userEvent.keyboard('{Enter}');
  await expect.element(list.getByRole('option').first()).toHaveFocus();
  await userEvent.tab();
  await expect
    .element(screen.getByRole('button', { name: 'Next' }))
    .toHaveFocus();
  await expect.element(list).not.toBeInTheDocument();
  await expect.poll(() => onBlur.mock.calls.length).toBe(1);
  expect(onBlur.mock.calls[0]![0].target).toBe(select.element());

  // Backwards, focus stops on the select itself first.
  (select.element() as HTMLElement).focus();
  await userEvent.keyboard('{Enter}');
  await expect.element(list.getByRole('option').first()).toHaveFocus();
  await userEvent.tab({ shift: true });
  await expect.element(select).toHaveFocus();
  await expect.poll(() => onBlur.mock.calls.length).toBe(1);
  await userEvent.tab({ shift: true });
  await expect
    .element(screen.getByRole('button', { name: 'Previous' }))
    .toHaveFocus();
  await expect.element(list).not.toBeInTheDocument();
  expect(onBlur).toHaveBeenCalledTimes(2);
});

test('calls onBlur after the list is dismissed by a click elsewhere', async () => {
  const onBlur = vi.fn();
  const screen = await render(
    <>
      <Select aria-label="Plan" options={plans} onBlur={onBlur} />
      <Input aria-label="Reason" />
    </>,
  );
  await screen.getByRole('combobox').click();
  await expect.element(screen.getByRole('listbox')).toBeVisible();

  await userEvent.click(document.body, { position: { x: 300, y: 300 } });
  await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
  await screen.getByRole('textbox').click();

  await expect.poll(() => onBlur.mock.calls.length).toBe(1);
});

test('goes back to its starting value when the form is reset', async () => {
  const screen = await render(
    <form data-testid="form">
      <Select
        aria-label="Plan"
        name="plan"
        options={plans}
        defaultValue="growth"
      />
      <Button type="reset">Reset</Button>
    </form>,
  );
  const form = screen.getByTestId('form').element() as HTMLFormElement;
  await screen.getByRole('combobox').click();
  await screen.getByRole('option', { name: 'Enterprise' }).click();
  await expect.poll(() => new FormData(form).get('plan')).toBe('enterprise');

  await screen.getByRole('button', { name: 'Reset' }).click();

  await expect.poll(() => new FormData(form).get('plan')).toBe('growth');
  await expect
    .element(screen.getByRole('combobox').getByText('Growth'))
    .toBeVisible();
});

test('stops a form from being submitted without a required choice', async () => {
  const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
  const screen = await render(
    <form onSubmit={onSubmit}>
      <Select aria-label="Plan" name="plan" options={plans} required />
      <Button type="submit">Save</Button>
    </form>,
  );
  const select = screen.getByRole('combobox', { name: 'Plan' });
  await expect.element(select).toBeRequired();

  await screen.getByRole('button', { name: 'Save' }).click();
  expect(onSubmit).not.toHaveBeenCalled();
  await expect.element(select).toHaveFocus();

  await select.click();
  await screen.getByRole('option', { name: 'Growth' }).click();
  await screen.getByRole('button', { name: 'Save' }).click();
  await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
});

test('shows a choice that is cut off in full on hover', async () => {
  const label = 'Enterprise, billed once a year in advance';
  const screen = await render(
    <div style={{ width: 160 }}>
      <Select
        aria-label="Plan"
        options={[{ value: 'enterprise', label }]}
        defaultValue="enterprise"
      />
    </div>,
  );

  await screen.getByText(label).hover();
  await expect.element(screen.getByText(label)).toHaveAttribute('title', label);
});

test('says so when there are no options', async () => {
  const screen = await render(<Select aria-label="Region" options={[]} />);

  await screen.getByRole('combobox').click();

  await expect.element(screen.getByText('No options')).toBeVisible();
  await expectAccessible();
});

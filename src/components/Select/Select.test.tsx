import { useState } from 'react';
import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Select } from 'cledger';
import { expectAccessible } from '../../test/accessibility';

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

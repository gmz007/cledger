import { useState, type FormEvent } from 'react';
import { expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Button, DateRangePicker, Field, type DateRange } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

const august = { from: '2026-08-18', to: '2026-08-31' };
const from = page.getByRole('combobox', { name: 'From' });
const to = page.getByRole('combobox', { name: 'To' });
const calendar = page.getByRole('dialog', { name: 'Choose dates' });
const hint = page.getByRole('status');
const day = (name: string) => page.getByRole('gridcell', { name, exact: true });
const selectedDays = () =>
  page.getByRole('gridcell', { selected: true }).elements().length;

function Period({
  start = august,
  onChange,
}: {
  start?: DateRange | null;
  onChange?: (range: DateRange | null) => void;
}) {
  const [period, setPeriod] = useState<DateRange | null>(start);
  return (
    <DateRangePicker
      aria-label="Period"
      value={period}
      onChange={(next) => {
        setPeriod(next);
        onChange?.(next);
      }}
    />
  );
}

test('picks both days with the mouse, one after the other', async () => {
  await page.viewport(1000, 700);
  const onChange = vi.fn();
  await render(<Period start={null} onChange={onChange} />);
  await expect
    .element(page.getByRole('group', { name: 'Period' }))
    .toBeVisible();
  await expect.element(from).toMatchTextContent('From');

  await from.click();
  await expect.element(hint).toMatchTextContent('first day');
  const { height } = calendar.element().getBoundingClientRect();
  await page.getByRole('gridcell', { name: / 10 / }).first().click();
  await expect.element(hint).toMatchTextContent('last day');
  await expect.element(from).toMatchTextContent('10');
  await expect.element(to).toMatchTextContent('To');
  await expect.element(to).toHaveAttribute('aria-expanded', 'true');
  expect(onChange).not.toHaveBeenCalled();
  // Otherwise the days would move under the pointer.
  expect(calendar.element().getBoundingClientRect().height).toBe(height);

  await page.getByRole('gridcell', { name: / 14 / }).first().hover();
  await expect.poll(selectedDays).toBe(5);
  await expectAccessible();
  await page.getByRole('gridcell', { name: / 14 / }).first().click();

  expect(onChange).toHaveBeenCalledOnce();
  await expect.element(calendar).not.toBeInTheDocument();
  await expect.element(to).toMatchTextContent('14');
  await expect.element(to).toHaveFocus();
});

test('changes only the last day', async () => {
  const onChange = vi.fn();
  await render(<Period onChange={onChange} />);
  await expect.element(from).toMatchTextContent('18 Aug 2026');
  await expect.element(to).toMatchTextContent('31 Aug 2026');

  await to.click();
  await expect.element(day('Monday 31 August 2026')).toHaveFocus();
  expect(selectedDays()).toBe(14);
  await day('Thursday 20 August 2026').click();

  expect(onChange).toHaveBeenCalledExactlyOnceWith({
    from: '2026-08-18',
    to: '2026-08-20',
  });
  await expect.element(calendar).not.toBeInTheDocument();
});

test('changes the first day, and then the last one if wanted', async () => {
  const onChange = vi.fn();
  await render(<Period onChange={onChange} />);

  await from.click();
  await day('Monday 10 August 2026').click();
  expect(onChange).toHaveBeenLastCalledWith({
    from: '2026-08-10',
    to: '2026-08-31',
  });
  await expect.element(hint).toMatchTextContent('last day');
  expect(selectedDays()).toBe(22);

  await userEvent.keyboard('{Escape}');
  await expect.element(calendar).not.toBeInTheDocument();
  await expect.element(from).toMatchTextContent('10 Aug 2026');
  await expect.element(to).toMatchTextContent('31 Aug 2026');
  expect(onChange).toHaveBeenCalledOnce();
});

test('starts a new range with a first day after the last one', async () => {
  const onChange = vi.fn();
  await render(<Period onChange={onChange} />);

  await from.click();
  await day('Thursday 3 September 2026').click();
  await expect.element(to).toMatchTextContent('To');
  expect(onChange).not.toHaveBeenCalled();

  // Closing it halfway brings the old range back.
  await userEvent.keyboard('{Escape}');
  await expect.element(calendar).not.toBeInTheDocument();
  await expect.element(from).toMatchTextContent('18 Aug 2026');
  await expect.element(to).toMatchTextContent('31 Aug 2026');
  expect(onChange).not.toHaveBeenCalled();
});

test('moves to the other date when its half is clicked', async () => {
  await render(
    <DateRangePicker
      aria-label="Period"
      defaultValue={{ from: '2026-01-05', to: '2026-06-20' }}
    />,
  );
  await from.click();
  await expect.element(day('Monday 5 January 2026')).toHaveFocus();

  await to.click();

  await expect.element(hint).toMatchTextContent('last day');
  await expect.element(day('Saturday 20 June 2026')).toHaveFocus();
});

test('starts a new range with a last day before the first one', async () => {
  const onChange = vi.fn();
  await render(<Period onChange={onChange} />);

  await to.click();
  await day('Monday 10 August 2026').click();
  await expect.element(from).toMatchTextContent('10 Aug 2026');
  await expect.element(to).toMatchTextContent('To');
  await expect.element(hint).toMatchTextContent('last day');
  expect(onChange).not.toHaveBeenCalled();

  await day('Thursday 20 August 2026').click();
  expect(onChange).toHaveBeenCalledExactlyOnceWith({
    from: '2026-08-10',
    to: '2026-08-20',
  });
  await expect.element(calendar).not.toBeInTheDocument();
});

test('picks the last day first when To is clicked on an empty range', async () => {
  const onChange = vi.fn();
  await render(<Period start={null} onChange={onChange} />);

  await to.click();
  await page.getByRole('gridcell', { name: / 14 / }).first().click();
  await expect.element(hint).toMatchTextContent('first day');
  await expect.element(from).toMatchTextContent('From');
  await expect.element(to).toMatchTextContent('14');

  await page.getByRole('gridcell', { name: / 10 / }).first().click();
  expect(onChange).toHaveBeenCalledOnce();
  await expect.element(calendar).not.toBeInTheDocument();
  await expect.element(from).toMatchTextContent('10');
  await expect.element(to).toMatchTextContent('14');
});

test('picks a range with the keyboard, starting again on the way', async () => {
  const onChange = vi.fn();
  await render(
    <DateRangePicker
      aria-label="Period"
      min="2026-08-18"
      max="2026-08-31"
      onChange={onChange}
    />,
  );
  await userEvent.tab();
  await userEvent.keyboard('{ArrowDown}');
  // Without a date it starts at today, or at the closest day to it.
  await expect.element(day('Monday 31 August 2026')).toHaveFocus();
  expect(selectedDays()).toBe(0);
  await userEvent.keyboard('{Enter}');
  await expect.element(hint).toMatchTextContent('last day');
  await userEvent.keyboard('{ArrowUp}{Enter}');
  await expect.element(from).toMatchTextContent('24 Aug 2026');
  await expect.element(to).toMatchTextContent('To');
  await userEvent.keyboard('{ArrowRight}');
  await expect.poll(selectedDays).toBe(2);
  await userEvent.keyboard('{Enter}');

  expect(onChange).toHaveBeenCalledExactlyOnceWith({
    from: '2026-08-24',
    to: '2026-08-25',
  });
  await expect.element(to).toHaveFocus();
});

test('clears both days', async () => {
  const onChange = vi.fn();
  await render(<Period onChange={onChange} />);
  await from.click();
  await page.getByRole('button', { name: 'Clear' }).click();

  expect(onChange).toHaveBeenCalledExactlyOnceWith(null);
  await expect.element(from).toMatchTextContent('From');
  await expect.element(to).toMatchTextContent('To');
});

test('shows the months before the latest day, not the empty one after', async () => {
  await render(
    <DateRangePicker
      aria-label="Period"
      defaultValue={{ from: '2025-12-31', to: '2026-01-01' }}
      max="2026-01-20"
    />,
  );
  await to.click();
  await expect.element(day('Thursday 1 January 2026')).toHaveFocus();
  await userEvent.keyboard('{PageDown}');

  await expect
    .element(page.getByRole('grid').nth(0))
    .toHaveAccessibleName('December 2025');
  await expect
    .element(page.getByRole('grid').nth(1))
    .toHaveAccessibleName('January 2026');
  await expect.element(day('Tuesday 20 January 2026')).toHaveFocus();
});

test('takes the label and error of a Field, and disabled', async () => {
  const field = (disabled: boolean) => (
    <Field label="Period" error="Choose a period.">
      <DateRangePicker disabled={disabled} />
    </Field>
  );
  const screen = await render(field(false));
  await expect
    .element(page.getByRole('group', { name: 'Period' }))
    .toBeVisible();
  for (const half of [from, to]) {
    await expect.element(half).toHaveAttribute('aria-invalid', 'true');
    await expect.element(half).toHaveAccessibleDescription('Choose a period.');
  }
  await expectAccessible(screen.container);

  await screen.rerender(field(true));
  await expect.element(from).toBeDisabled();
  await expect.element(to).toBeDisabled();
});

test('stops a form from being submitted without a required range', async () => {
  const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
  await render(
    <form onSubmit={onSubmit}>
      <DateRangePicker aria-label="Period" required />
      <Button type="submit">Save</Button>
    </form>,
  );

  await page.getByRole('button', { name: 'Save' }).click();

  expect(onSubmit).not.toHaveBeenCalled();
  await expect.element(from).toHaveFocus();

  await from.click();
  await page.getByRole('gridcell', { name: / 10 / }).first().click();
  await page.getByRole('gridcell', { name: / 14 / }).first().click();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
});

test('sends its days with a form, and goes back to them on reset', async () => {
  const screen = await render(
    <form data-testid="form">
      <DateRangePicker
        aria-label="Period"
        defaultValue={august}
        fromName="start"
        toName="end"
      />
      <Button type="reset">Reset</Button>
    </form>,
  );
  const form = screen.getByTestId('form').element() as HTMLFormElement;
  const data = () => Object.fromEntries(new FormData(form));
  await to.click();
  await day('Thursday 20 August 2026').click();
  await expect.poll(data).toEqual({ start: '2026-08-18', end: '2026-08-20' });

  await page.getByRole('button', { name: 'Reset' }).click();

  await expect.poll(data).toEqual({ start: '2026-08-18', end: '2026-08-31' });
  await expect.element(to).toMatchTextContent('31 Aug 2026');
});

test('calls onBlur on leaving it, but not on moving inside it', async () => {
  const onBlur = vi.fn();
  await render(
    <>
      <DateRangePicker aria-label="Period" required onBlur={onBlur} />
      <Button>Next</Button>
    </>,
  );
  const next = page.getByRole('button', { name: 'Next', exact: true });
  await userEvent.tab();
  await expect.element(from).toHaveFocus();
  await userEvent.tab();
  await expect.element(to).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect.element(calendar).toBeVisible();
  await userEvent.keyboard('{Escape}');
  await expect.element(to).toHaveFocus();
  expect(onBlur).not.toHaveBeenCalled();

  await userEvent.keyboard('{Enter}');
  await expect
    .poll(() => document.activeElement?.getAttribute('role'))
    .toBe('gridcell');
  await userEvent.tab();
  await expect.element(next).toHaveFocus();
  await expect.element(calendar).not.toBeInTheDocument();
  await expect.poll(() => onBlur.mock.calls.length).toBe(1);
});

test('puts the halves and the months below each other when narrow', async () => {
  await page.viewport(320, 740);
  await render(
    <div style={{ width: 200 }}>
      <Period />
    </div>,
  );
  const top = (half: typeof from) => half.element().getBoundingClientRect().top;
  expect(top(to)).toBeGreaterThan(top(from));

  await from.click();
  await expect.element(calendar).toBeVisible();
  const box = calendar.element().getBoundingClientRect();
  expect(box.left).toBeGreaterThanOrEqual(0);
  expect(box.right).toBeLessThanOrEqual(320);
  expect(box.bottom).toBeLessThanOrEqual(740);
});

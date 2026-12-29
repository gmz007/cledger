import { createRef, useState, type FormEvent } from 'react';
import { expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Button, DatePicker, Field, Modal } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

const day = (name: string) => page.getByRole('gridcell', { name, exact: true });
const calendar = page.getByRole('dialog', { name: 'Choose a date' });
/** Undefined until focus is on a day, as the picker has a label as well. */
const focusedDay = () =>
  document.activeElement
    ?.closest('[role="gridcell"]')
    ?.getAttribute('aria-label');

test('picks a day with the mouse and gives focus back', async () => {
  const onChange = vi.fn();
  const screen = await render(
    <Field label="Due date" help="When to pay.">
      <DatePicker defaultValue="2026-09-12" onChange={onChange} />
    </Field>,
  );
  const picker = screen.getByRole('combobox', { name: 'Due date' });
  await expect.element(picker).toMatchTextContent('12 Sep 2026');
  await expect.element(picker).toHaveAccessibleDescription('When to pay.');

  await picker.click();
  await expect
    .element(day('Saturday 12 September 2026'))
    .toHaveAttribute('aria-selected', 'true');
  await expectAccessible();
  await day('Thursday 17 September 2026').click();

  expect(onChange).toHaveBeenCalledExactlyOnceWith('2026-09-17');
  await expect.element(picker).toMatchTextContent('17 Sep 2026');
  await expect.element(calendar).not.toBeInTheDocument();
  await expect.element(picker).toHaveFocus();
});

test('picks a day with the keyboard', async () => {
  const onChange = vi.fn();
  await render(
    <DatePicker
      aria-label="Due"
      defaultValue="2026-08-31"
      onChange={onChange}
    />,
  );
  await userEvent.tab();
  await userEvent.keyboard('{ArrowDown}');
  await expect.poll(focusedDay).toBe('Monday 31 August 2026');

  const steps = [
    ['{ArrowRight}', 'Tuesday 1 September 2026'],
    ['{ArrowDown}', 'Tuesday 8 September 2026'],
    ['{End}', 'Sunday 13 September 2026'],
    ['{Home}', 'Monday 7 September 2026'],
    ['{ArrowUp}', 'Monday 31 August 2026'],
    // A shorter month has no 31st.
    ['{PageDown}', 'Wednesday 30 September 2026'],
    ['{Shift>}{PageUp}{/Shift}', 'Tuesday 30 September 2025'],
    ['{PageUp}', 'Saturday 30 August 2025'],
    ['{ArrowLeft}', 'Friday 29 August 2025'],
  ] as const;
  for (const [key, expected] of steps) {
    await userEvent.keyboard(key);
    expect(focusedDay()).toBe(expected);
  }
  await userEvent.keyboard('{Enter}');

  expect(onChange).toHaveBeenCalledExactlyOnceWith('2025-08-29');
  await expect.element(page.getByRole('combobox')).toHaveFocus();
});

test('closes with Escape without a change', async () => {
  const onChange = vi.fn();
  await render(<DatePicker aria-label="Due" onChange={onChange} />);
  await page.getByRole('combobox').click();
  await expect.poll(focusedDay).toBeTruthy();

  await userEvent.keyboard('{ArrowRight}{Escape}');

  await expect.element(calendar).not.toBeInTheDocument();
  await expect.element(page.getByRole('combobox')).toHaveFocus();
  expect(onChange).not.toHaveBeenCalled();
});

test('stays between the earliest and the latest day', async () => {
  await render(
    <DatePicker
      aria-label="Due"
      defaultValue="2026-09-12"
      min="2026-08-20"
      max="2026-09-20"
    />,
  );
  await page.getByRole('combobox').click();
  await expect.element(day('Sunday 20 September 2026')).toBeEnabled();
  await expect.element(day('Monday 21 September 2026')).toBeDisabled();

  await userEvent.keyboard('{PageDown}');
  expect(focusedDay()).toBe('Sunday 20 September 2026');
  const next = page.getByRole('button', { name: 'Next month' });
  await expect.element(next).toHaveAttribute('aria-disabled', 'true');

  // The year before has nothing to choose, so this goes back as far as it can.
  await page.getByRole('button', { name: 'Previous year' }).click();
  await expect.element(day('Thursday 20 August 2026')).toBeEnabled();
  await expect.element(day('Wednesday 19 August 2026')).toBeDisabled();
  await expect
    .element(page.getByRole('button', { name: 'Previous month' }))
    .toHaveAttribute('aria-disabled', 'true');
});

test('marks today, and opens there without a date', async () => {
  await render(<DatePicker aria-label="Due" />);
  await page.getByRole('combobox').click();
  await expect
    .poll(() => document.activeElement?.getAttribute('aria-current'))
    .toBe('date');
  expect(document.activeElement).toMatchTextContent(
    String(new Date().getDate()),
  );
});

test('clears the date, unless one is required', async () => {
  const onChange = vi.fn();
  const picker = (required: boolean) => (
    <DatePicker
      aria-label="Due"
      defaultValue="2026-09-12"
      required={required}
      onChange={onChange}
    />
  );
  const screen = await render(picker(true));
  const clear = page.getByRole('button', { name: 'Clear' });
  await page.getByRole('combobox').click();
  await expect.element(calendar).toBeVisible();
  await expect.element(clear).not.toBeInTheDocument();

  await screen.rerender(picker(false));
  await clear.click();

  expect(onChange).toHaveBeenCalledExactlyOnceWith(null);
  await expect
    .element(page.getByRole('combobox'))
    .toMatchTextContent('Choose a date');
});

test('shows the value the app holds', async () => {
  const screen = await render(<DatePicker aria-label="Due" value="" />);
  const picker = page.getByRole('combobox');
  await expect.element(picker).toMatchTextContent('Choose a date');

  await screen.rerender(<DatePicker aria-label="Due" value="2026-09-02" />);
  await picker.click();
  await day('Friday 4 September 2026').click();

  await expect.element(picker).toMatchTextContent('02 Sep 2026');
});

test('sends its value with a form, and goes back to it on reset', async () => {
  const screen = await render(
    <form data-testid="form">
      <DatePicker aria-label="Due" name="due" defaultValue="2026-09-12" />
      <Button type="reset">Reset</Button>
    </form>,
  );
  const form = screen.getByTestId('form').element() as HTMLFormElement;
  await page.getByRole('combobox').click();
  await day('Friday 4 September 2026').click();
  await expect
    .poll(() => [...new FormData(form)])
    .toEqual([['due', '2026-09-04']]);

  await page.getByRole('button', { name: 'Reset' }).click();

  await expect.poll(() => new FormData(form).get('due')).toBe('2026-09-12');
  await expect
    .element(page.getByRole('combobox'))
    .toMatchTextContent('12 Sep 2026');
});

test('stops a form from being submitted without a required date', async () => {
  const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
  await render(
    <form onSubmit={onSubmit}>
      <DatePicker aria-label="Due" defaultValue="" required />
      <Button type="submit">Save</Button>
    </form>,
  );
  const picker = page.getByRole('combobox');
  await expect.element(picker).toBeRequired();

  await page.getByRole('button', { name: 'Save' }).click();
  expect(onSubmit).not.toHaveBeenCalled();
  await expect.element(picker).toHaveFocus();

  await picker.click();
  await page.getByRole('gridcell', { name: / 15 / }).click();
  await page.getByRole('button', { name: 'Save' }).click();
  await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
});

test('takes a ref, an error and disabled like other controls', async () => {
  const ref = createRef<HTMLButtonElement>();
  const field = (disabled: boolean) => (
    <Field label="Due date" error="Choose when it is due.">
      <DatePicker ref={ref} id="due" disabled={disabled} />
    </Field>
  );
  const screen = await render(field(false));
  const picker = screen.getByRole('combobox', { name: 'Due date' });

  await expect.element(picker).toHaveAttribute('id', 'due');
  await expect.element(picker).toHaveAttribute('aria-invalid', 'true');
  await expect
    .element(picker)
    .toHaveAccessibleDescription('Choose when it is due.');
  await expectAccessible(screen.container);
  ref.current!.focus();
  await expect.element(picker).toHaveFocus();

  await screen.rerender(field(true));
  await picker.click({ force: true });
  await expect.element(calendar).not.toBeInTheDocument();
});

test('calls onBlur on leaving it, but not on opening the calendar', async () => {
  const onBlur = vi.fn();
  await render(
    <>
      <DatePicker aria-label="Due" required onBlur={onBlur} />
      <Button>Next</Button>
    </>,
  );
  const next = page.getByRole('button', { name: 'Next', exact: true });

  await page.getByRole('combobox').click();
  await page.getByRole('gridcell', { name: / 15 / }).click();
  await expect.element(page.getByRole('combobox')).toHaveFocus();
  expect(onBlur).not.toHaveBeenCalled();

  // Tab leaves the open calendar from its last stop, the day.
  await userEvent.keyboard('{Enter}');
  await expect.poll(focusedDay).toBeTruthy();
  await userEvent.tab();
  await expect.element(next).toHaveFocus();
  await expect.element(calendar).not.toBeInTheDocument();
  await expect.poll(() => onBlur.mock.calls.length).toBe(1);
});

test('Escape in a modal closes only the calendar', async () => {
  function InvoiceModal() {
    const [open, setOpen] = useState(true);
    return (
      <Modal open={open} onClose={() => setOpen(false)} title="New invoice">
        <DatePicker aria-label="Due" defaultValue="2026-09-12" />
      </Modal>
    );
  }
  await render(<InvoiceModal />);
  const modal = page.getByRole('dialog', { name: 'New invoice' });
  await page.getByRole('combobox').click();
  await expect.poll(focusedDay).toBe('Saturday 12 September 2026');
  await userEvent.keyboard('{PageDown}');
  expect(focusedDay()).toBe('Monday 12 October 2026');

  await userEvent.keyboard('{Escape}');
  await expect.element(calendar).not.toBeInTheDocument();
  await expect.element(modal).toBeVisible();
  await expect.element(page.getByRole('combobox')).toHaveFocus();

  await userEvent.keyboard('{Escape}');
  await expect.element(modal).not.toBeInTheDocument();
});

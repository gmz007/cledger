import { useState } from 'react';
import { expect, test, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { DateRangePicker, type DateRange } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

const august = { from: '2026-08-18', to: '2026-08-31' };
const picker = page.getByRole('combobox', { name: 'Period' });
const calendar = page.getByRole('dialog', { name: 'Choose dates' });
const day = (name: string) => page.getByRole('gridcell', { name, exact: true });
const selectedDays = () =>
  page.getByRole('gridcell', { selected: true }).elements().length;

function Period({
  onChange,
}: {
  onChange?: (range: DateRange | null) => void;
}) {
  const [period, setPeriod] = useState<DateRange | null>(august);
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

test('picks a range over two months with the mouse', async () => {
  await page.viewport(1000, 700);
  const onChange = vi.fn();
  await render(<Period onChange={onChange} />);
  await expect.element(picker).toMatchTextContent('18 Aug – 31 Aug 2026');

  await picker.click();
  expect(selectedDays()).toBe(14);
  await expectAccessible();
  const { height } = calendar.element().getBoundingClientRect();

  await day('Tuesday 25 August 2026').click();
  await expect.element(page.getByRole('status')).toMatchTextContent('last day');
  expect(onChange).not.toHaveBeenCalled();
  // Otherwise the days would move under the pointer.
  expect(calendar.element().getBoundingClientRect().height).toBe(height);

  await day('Wednesday 2 September 2026').hover();
  await expect.poll(selectedDays).toBe(9);
  await day('Wednesday 2 September 2026').click();

  expect(onChange).toHaveBeenCalledExactlyOnceWith({
    from: '2026-08-25',
    to: '2026-09-02',
  });
  await expect.element(calendar).not.toBeInTheDocument();
  await expect.element(picker).toMatchTextContent('25 Aug – 02 Sep 2026');
});

test('picks a range backwards with the keyboard', async () => {
  const onChange = vi.fn();
  await render(<Period onChange={onChange} />);
  await userEvent.tab();
  await userEvent.keyboard('{Enter}');
  await expect.element(day('Tuesday 18 August 2026')).toHaveFocus();

  await userEvent.keyboard('{Enter}');
  await expect.element(page.getByRole('status')).toMatchTextContent('last day');
  await userEvent.keyboard('{ArrowUp}');
  await expect.poll(selectedDays).toBe(8);
  await userEvent.keyboard('{Enter}');

  expect(onChange).toHaveBeenCalledExactlyOnceWith({
    from: '2026-08-11',
    to: '2026-08-18',
  });
});

test('forgets the first day when it is closed before the last', async () => {
  const onChange = vi.fn();
  await render(<Period onChange={onChange} />);
  await picker.click();
  await day('Monday 3 August 2026').click();
  await userEvent.keyboard('{Escape}');
  await expect.element(calendar).not.toBeInTheDocument();

  await picker.click();
  await expect
    .element(page.getByRole('status'))
    .toMatchTextContent('first day');
  expect(selectedDays()).toBe(14);

  await page.getByRole('button', { name: 'Clear' }).click();
  expect(onChange).toHaveBeenCalledExactlyOnceWith(null);
  await expect.element(picker).toMatchTextContent('Choose dates');
});

test('shows the months before the latest day, not the empty one after', async () => {
  await render(
    <DateRangePicker
      aria-label="Period"
      defaultValue={{ from: '2025-12-31', to: '2026-01-01' }}
      max="2026-01-20"
    />,
  );
  await expect.element(picker).toMatchTextContent('31 Dec 2025 – 01 Jan 2026');
  await picker.click();
  await userEvent.keyboard('{PageDown}');

  await expect
    .element(page.getByRole('grid').nth(0))
    .toHaveAccessibleName('December 2025');
  await expect
    .element(page.getByRole('grid').nth(1))
    .toHaveAccessibleName('January 2026');
  await expect.element(day('Tuesday 20 January 2026')).toHaveFocus();
});

test('sends both days with a form', async () => {
  const screen = await render(
    <form data-testid="form">
      <DateRangePicker
        aria-label="Period"
        defaultValue={august}
        fromName="from"
        toName="to"
      />
    </form>,
  );
  const form = screen.getByTestId('form').element() as HTMLFormElement;

  expect(Object.fromEntries(new FormData(form))).toEqual(august);
});

test('fits a phone, with the months below each other', async () => {
  await page.viewport(320, 740);
  await render(<Period />);
  await picker.click();
  await expect.element(calendar).toBeVisible();

  const box = calendar.element().getBoundingClientRect();
  expect(box.left).toBeGreaterThanOrEqual(0);
  expect(box.right).toBeLessThanOrEqual(320);
  expect(box.bottom).toBeLessThanOrEqual(740);
});

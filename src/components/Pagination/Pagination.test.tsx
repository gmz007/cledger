import { useState } from 'react';
import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { Pagination } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';
import { pageNumbers } from './pages.js';

function Accounts({ total }: { total: number }) {
  const [page, setPage] = useState(1);
  return (
    <Pagination
      page={page}
      pageSize={12}
      total={total}
      onPageChange={setPage}
    />
  );
}

test('moves between pages and says which records are shown', async () => {
  const screen = await render(<Accounts total={1204} />);
  const previous = screen.getByRole('button', { name: 'Previous' });
  const next = screen.getByRole('button', { name: 'Next' });

  await expect.element(screen.getByText('Showing 1–12 of 1,204')).toBeVisible();
  await expect.element(previous).toBeDisabled();

  await next.click();
  await expect
    .element(screen.getByRole('button', { name: 'Page 2', exact: true }))
    .toHaveAttribute('aria-current', 'page');

  await screen.getByRole('button', { name: 'Page 101' }).click();
  await expect
    .element(screen.getByText('Showing 1,201–1,204 of 1,204'))
    .toBeVisible();
  await expect.element(next).toBeDisabled();
  await expectAccessible(screen.container);
});

test('writes the page numbers as it writes the counts', async () => {
  const screen = await render(<Accounts total={24000} />);

  await expect
    .element(screen.getByRole('button', { name: 'Page 2,000' }))
    .toMatchTextContent('2,000');
});

test('has nowhere to go without records', async () => {
  const screen = await render(<Accounts total={0} />);

  await expect.element(screen.getByText('No records')).toBeVisible();
  await expect
    .element(screen.getByRole('button', { name: 'Next' }))
    .toBeDisabled();
});

test('shows the last page when the one it is on is gone', async () => {
  const onPageChange = vi.fn();
  const screen = await render(
    <Pagination
      page={5}
      pageSize={12}
      total={20}
      onPageChange={onPageChange}
    />,
  );

  await expect.element(screen.getByText('Showing 13–20 of 20')).toBeVisible();
  await expect
    .element(screen.getByRole('button', { name: 'Page 2' }))
    .toHaveAttribute('aria-current', 'page');

  await screen.getByRole('button', { name: 'Previous' }).click();
  expect(onPageChange).toHaveBeenCalledWith(1);
});

test('leaves out pages in a long list, always at the same length', () => {
  expect(pageNumbers(2, 5)).toEqual([1, 2, 3, 4, 5]);
  expect(pageNumbers(4, 20)).toEqual([1, 2, 3, 4, 5, null, 20]);
  expect(pageNumbers(5, 20)).toEqual([1, null, 4, 5, 6, null, 20]);
  expect(pageNumbers(17, 20)).toEqual([1, null, 16, 17, 18, 19, 20]);
});

test('keeps the focus on Next on the last page', async () => {
  const screen = await render(<Accounts total={24} />);
  const next = screen.getByRole('button', { name: 'Next' });

  await next.click();
  await expect.element(next).toBeDisabled();
  await expect.element(next).toHaveFocus();
});

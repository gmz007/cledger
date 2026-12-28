import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { ProgressBar } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

test('says how much is used', async () => {
  const screen = await render(
    <ProgressBar label="Storage used" value={72.4} max={200} />,
  );
  const meter = screen.getByRole('meter', { name: 'Storage used' });

  await expect.element(meter).toHaveAttribute('aria-valuetext', '36%');
  await expect.element(screen.getByText('36%')).toBeVisible();
  await expectAccessible(screen.container);
});

test('shows more than 100% as a full bar', async () => {
  const screen = await render(<ProgressBar label="API calls" value={102} />);
  const meter = screen.getByRole('meter').element();

  await expect.element(screen.getByText('102%')).toBeVisible();
  expect(meter.getAttribute('aria-valuenow')).toBe('100');
  expect(meter.firstElementChild!.clientWidth).toBe(meter.clientWidth);
});

test('keeps a decimal below 1%', async () => {
  const screen = await render(<ProgressBar label="API calls" value={0.42} />);
  await expect.element(screen.getByText('0.4%')).toBeVisible();
});

test('copes with a quota of zero', async () => {
  const screen = await render(
    <>
      <ProgressBar label="Unused" value={0} max={0} />
      <ProgressBar label="Used" value={12} max={0} />
    </>,
  );

  await expect
    .element(screen.getByRole('meter', { name: 'Unused' }))
    .toHaveAttribute('aria-valuetext', '0%');
  await expect
    .element(screen.getByRole('meter', { name: 'Used', exact: true }))
    .toHaveAttribute('aria-valuetext', '100%');
});

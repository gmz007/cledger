import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { Skeleton } from 'cledger';

test('takes a size and is skipped by screen readers', async () => {
  const screen = await render(<Skeleton width={148} />);
  const bar = screen.container.firstElementChild!;

  expect(bar.getBoundingClientRect().width).toBe(148);
  expect(bar.getAttribute('aria-hidden')).toBe('true');
});

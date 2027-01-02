import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { Steps } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

const items = [
  { label: 'What happened', href: '/claim/event' },
  { label: 'Damaged items', href: '/claim/items' },
  { label: 'Photos and receipts' },
  { label: 'Check and send' },
];

test('says which steps are done and which one is current', async () => {
  const screen = await render(
    <Steps label="Claim" items={items} current={3} />,
  );

  const steps = screen.getByRole('list', { name: 'Claim' });
  const [first, second, third, fourth] = steps.getByRole('listitem').elements();
  expect(first).toHaveTextContent('✓What happened (done)');
  expect(second).toHaveTextContent('✓Damaged items (done)');
  expect(third).toHaveAttribute('aria-current', 'step');
  expect(third).toHaveTextContent('3Photos and receipts');
  expect(fourth).toHaveTextContent('4Check and send');
  await expectAccessible(screen.container);
});

test('links back to a step, but not to the current one', async () => {
  const onNavigate = vi.fn();
  const screen = await render(
    <Steps label="Claim" items={items} current={2} onNavigate={onNavigate} />,
  );

  expect(screen.getByRole('link').elements()).toHaveLength(1);
  await screen.getByRole('link', { name: 'What happened (done)' }).click();
  expect(onNavigate).toHaveBeenCalledWith('/claim/event');
});

test('marks all steps as done after the last one', async () => {
  const screen = await render(
    <Steps label="Claim" items={items} current={5} />,
  );

  for (const step of screen.getByRole('listitem').elements()) {
    expect(step.textContent).toMatch(/\(done\)$/);
    expect(step).not.toHaveAttribute('aria-current');
  }
});

test('marks a step with a problem, also when it is done', async () => {
  const screen = await render(
    <Steps
      label="Claim"
      items={[{ ...items[0]!, problem: true }, ...items.slice(1)]}
      current={4}
    />,
  );

  const link = screen.getByRole('link', {
    name: 'What happened (needs attention)',
  });
  expect(link.element().textContent).toMatch(/^!/);
  await expectAccessible(screen.container);
});

test('shows only the label of the current step in a narrow space', async () => {
  const screen = await render(
    <div style={{ width: 340 }}>
      <Steps label="Claim" items={items} current={2} />
    </div>,
  );
  const widthOf = (text: string) =>
    screen.getByText(text).element().getBoundingClientRect().width;

  expect(widthOf('Damaged items')).toBeGreaterThan(50);
  expect(widthOf('What happened')).toBe(1);
  expect(widthOf('Check and send')).toBe(1);

  // Screen readers still get the label, and the link is easy to hit.
  const link = screen.getByRole('link', { name: 'What happened (done)' });
  const { width, height } = link.element().getBoundingClientRect();
  expect(width).toBeGreaterThanOrEqual(28);
  expect(height).toBeGreaterThanOrEqual(28);
  await expectAccessible(screen.container);
});

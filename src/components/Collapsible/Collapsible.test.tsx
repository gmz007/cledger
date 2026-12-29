import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Collapsible, Input, Panel } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

test('opens and closes with a click or the keyboard', async () => {
  const screen = await render(
    <Collapsible title="Request details">Trace 8f2c-11ab</Collapsible>,
  );
  const trigger = screen.getByRole('button', { name: 'Request details' });
  const content = screen.getByText('Trace 8f2c-11ab');
  await expect.element(content).not.toBeVisible();
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'false');
  await expectAccessible(screen.container);

  await trigger.click();
  await expect.element(content).toBeVisible();
  await expect.element(trigger).toHaveAttribute('aria-expanded', 'true');
  await expectAccessible(screen.container);

  await userEvent.keyboard('{Enter}');
  await expect.element(content).not.toBeVisible();
  await userEvent.keyboard(' ');
  await expect.element(content).toBeVisible();
});

test('keeps what was typed while closed', async () => {
  const screen = await render(
    <Collapsible title="Advanced" defaultOpen>
      <Input aria-label="Webhook" />
    </Collapsible>,
  );
  const trigger = screen.getByRole('button', { name: 'Advanced' });
  const input = screen.getByLabelText('Webhook');
  await input.fill('https://example.com/hook');

  await trigger.click();
  await expect.element(input).not.toBeVisible();
  await trigger.click();
  await expect.element(input).toBeVisible();
  await expect.element(input).toHaveValue('https://example.com/hook');
});

test('stacks in a flush panel with one line between', async () => {
  const screen = await render(
    <Panel title="Questions" flush>
      <Collapsible title="First">One</Collapsible>
      <Collapsible title="Second">Two</Collapsible>
    </Panel>,
  );
  const first = screen.getByRole('button', { name: 'First' });
  const second = screen.getByRole('button', { name: 'Second' });

  expect(
    second.element().getBoundingClientRect().top -
      first.element().getBoundingClientRect().bottom,
  ).toBe(1);

  // Each opens on its own.
  await first.click();
  await second.click();
  await expect.element(screen.getByText('One')).toBeVisible();
  await expect.element(screen.getByText('Two')).toBeVisible();
});

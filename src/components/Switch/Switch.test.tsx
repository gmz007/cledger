import { createRef } from 'react';
import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Switch } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

test('is a switch with a label and help text', async () => {
  const screen = await render(
    <Switch help="Password sign-in stops working.">
      Require single sign-on
    </Switch>,
  );
  const control = screen.getByRole('switch', {
    name: 'Require single sign-on',
  });

  await expect
    .element(control)
    .toHaveAccessibleDescription('Password sign-in stops working.');
  await expectAccessible(screen.container);
});

test('turns on from its label and off with Space', async () => {
  const ref = createRef<HTMLInputElement>();
  const screen = await render(<Switch ref={ref}>Require sign-on</Switch>);
  const control = screen.getByRole('switch');

  await screen.getByText('Require sign-on').click();
  await expect.element(control).toBeChecked();

  ref.current!.focus();
  await userEvent.keyboard(' ');
  await expect.element(control).not.toBeChecked();
});

test('submits and resets with a form', async () => {
  const screen = await render(
    <form data-testid="form">
      <Switch name="sso" defaultChecked>
        Require single sign-on
      </Switch>
    </form>,
  );
  const form = screen.getByTestId('form').element() as HTMLFormElement;
  const control = screen.getByRole('switch');
  expect(new FormData(form).get('sso')).toBe('on');

  await control.click();
  expect(new FormData(form).get('sso')).toBeNull();

  form.reset();
  await expect.element(control).toBeChecked();
});

test('shows its help text without a label', async () => {
  const screen = await render(
    <Switch aria-label="Require sign-on" help="Password sign-in stops." />,
  );

  await expect
    .element(screen.getByText('Password sign-in stops.'))
    .toBeVisible();
  await expect
    .element(screen.getByRole('switch'))
    .toHaveAccessibleDescription('Password sign-in stops.');
});

test('style sizes it together with its label', async () => {
  const screen = await render(
    <Switch style={{ width: 150 }}>Require sign-on</Switch>,
  );
  const control = screen.getByRole('switch').element();

  expect(control.getBoundingClientRect().width).toBe(30);
  expect(control.parentElement!.getBoundingClientRect().width).toBe(150);
});

test('breaks a long name, but not a short word in a tight row', async () => {
  const name = 'reconciliation_export_2026_09_halliwell_freight_final.csv';
  const screen = await render(
    <>
      <div style={{ width: 200 }}>
        <Switch>{name}</Switch>
      </div>
      <div style={{ display: 'flex', width: 200 }}>
        <div style={{ flex: '0 1 400px' }} />
        <Switch>Notifications</Switch>
      </div>
    </>,
  );
  const heightOf = (text: string) =>
    screen.getByText(text).element().getBoundingClientRect().height;

  expect(
    screen.getByText(name).element().getBoundingClientRect().right,
  ).toBeLessThanOrEqual(
    screen.container.firstElementChild!.getBoundingClientRect().right,
  );
  expect(heightOf(name)).toBeGreaterThan(30);
  expect(heightOf('Notifications')).toBeLessThan(20);
});

test('shows an error in place of its help text', async () => {
  const screen = await render(
    <Switch help="Copies all records once a day." error="Upgrade the plan.">
      Daily backups
    </Switch>,
  );
  const control = screen.getByRole('switch', { name: 'Daily backups' });

  await expect.element(control).toHaveAttribute('aria-invalid', 'true');
  await expect
    .element(control)
    .toHaveAccessibleDescription('Upgrade the plan.');
  await expect.element(screen.getByText('Upgrade the plan.')).toBeVisible();
  await expect
    .element(screen.getByText('Copies all records once a day.'))
    .not.toBeInTheDocument();
  await expectAccessible(screen.container);
});

test('keeps the red ring of an error while disabled or under the pointer', async () => {
  const screen = await render(
    <>
      <Switch error="Upgrade the plan.">Daily backups</Switch>
      <Switch disabled error="Upgrade the plan.">
        Weekly backups
      </Switch>
      <Switch disabled>Monthly backups</Switch>
    </>,
  );
  const ringOf = (name: string) =>
    getComputedStyle(screen.getByRole('switch', { name }).element()).boxShadow;
  const red = ringOf('Daily backups');
  expect(red).toContain('rgba(164, 87, 60');

  const daily = screen.getByRole('switch', { name: 'Daily backups' });
  await daily.hover();
  await Promise.all(
    daily
      .element()
      .getAnimations()
      .map(({ finished }) => finished),
  );
  expect(ringOf('Daily backups')).toBe(red);
  expect(ringOf('Weekly backups')).toBe(red);

  await screen.getByRole('switch', { name: 'Monthly backups' }).hover();
  await expect.poll(() => ringOf('Monthly backups')).toBe('none');
});

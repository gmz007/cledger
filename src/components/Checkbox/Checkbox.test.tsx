import { createRef, useState } from 'react';
import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Checkbox } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

test('toggles from its label and with Space, and submits with a form', async () => {
  const ref = createRef<HTMLInputElement>();
  const screen = await render(
    <form data-testid="form">
      <Checkbox ref={ref} name="notify" value="yes">
        Notify the owner
      </Checkbox>
    </form>,
  );
  const checkbox = screen.getByRole('checkbox', { name: 'Notify the owner' });
  const form = screen.getByTestId('form').element() as HTMLFormElement;
  await expectAccessible(screen.container);

  await screen.getByText('Notify the owner').click();
  await expect.element(checkbox).toBeChecked();
  expect(new FormData(form).get('notify')).toBe('yes');

  ref.current!.focus();
  await userEvent.keyboard(' ');
  await expect.element(checkbox).not.toBeChecked();
});

test('stays indeterminate until the app says otherwise', async () => {
  function SelectAll() {
    const [clicks, setClicks] = useState(0);
    return (
      <Checkbox
        checked={false}
        indeterminate
        onChange={() => setClicks(clicks + 1)}
      >
        All regions, clicked {clicks}
      </Checkbox>
    );
  }
  const screen = await render(<SelectAll />);
  const checkbox = screen.getByRole('checkbox');
  await expect.element(checkbox).toBePartiallyChecked();

  await checkbox.click();

  await expect.element(checkbox).toHaveAccessibleName(/clicked 1/);
  await expect.element(checkbox).toBePartiallyChecked();
});

test('does nothing while disabled', async () => {
  const onChange = vi.fn();
  const screen = await render(
    <Checkbox disabled onChange={onChange}>
      Notify the owner
    </Checkbox>,
  );

  await screen.getByText('Notify the owner').click({ force: true });

  await expect.element(screen.getByRole('checkbox')).not.toBeChecked();
  expect(onChange).not.toHaveBeenCalled();
});

test('a label with a link in it wraps like a sentence', async () => {
  const screen = await render(
    <div style={{ width: 160 }}>
      <Checkbox>
        I have read and agree to the <a href="#terms">terms</a> and the policy
      </Checkbox>
    </div>,
  );
  const link = screen.getByRole('link').element();
  const text = link.parentElement!.getBoundingClientRect();

  // Side by side, each piece would start at the top.
  expect(link.getBoundingClientRect().top).toBeGreaterThan(text.top + 10);
  await expect
    .element(screen.getByRole('checkbox'))
    .toHaveAccessibleName('I have read and agree to the terms and the policy');
});

test('still shows the dash while disabled', async () => {
  const screen = await render(
    <Checkbox disabled indeterminate>
      All scopes
    </Checkbox>,
  );

  const { backgroundImage } = getComputedStyle(
    screen.getByRole('checkbox').element(),
  );
  expect(backgroundImage).toContain('linear-gradient');
});

test('style sizes it together with its label', async () => {
  const screen = await render(
    <Checkbox style={{ width: 150 }}>Notify the owner</Checkbox>,
  );
  const checkbox = screen.getByRole('checkbox').element();

  expect(checkbox.getBoundingClientRect().width).toBe(13);
  expect(checkbox.parentElement!.getBoundingClientRect().width).toBe(150);
});

test('breaks a long name, but not a short word in a tight row', async () => {
  const name = 'reconciliation_export_2026_09_halliwell_freight_final.csv';
  const screen = await render(
    <>
      <div style={{ width: 200 }}>
        <Checkbox>{name}</Checkbox>
      </div>
      <div style={{ display: 'flex', width: 200 }}>
        <div style={{ flex: '0 1 400px' }} />
        <Checkbox>Notifications</Checkbox>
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

test('shows an error and has it read out with the checkbox', async () => {
  const checkbox = (error?: string) => (
    <Checkbox aria-describedby="note" error={error}>
      I accept the terms
    </Checkbox>
  );
  const screen = await render(
    <>
      {checkbox()}
      <p id="note">You can read them first.</p>
    </>,
  );
  const input = screen.getByRole('checkbox', { name: 'I accept the terms' });
  await expect.element(input).not.toHaveAttribute('aria-invalid');
  const label = input.element().closest('label')!;
  const top = label.getBoundingClientRect().top;
  expect(label.parentElement!.getBoundingClientRect().height).toBe(
    label.getBoundingClientRect().height,
  );
  const announcer = screen.container.querySelector('[aria-live=polite]');

  await screen.rerender(
    <>
      {checkbox('Accept the terms to continue.')}
      <p id="note">You can read them first.</p>
    </>,
  );

  await expect.element(input).toHaveAttribute('aria-invalid', 'true');
  await expect
    .element(input)
    .toHaveAccessibleDescription(
      'You can read them first. Accept the terms to continue.',
    );
  expect(announcer!.textContent).toBe('Accept the terms to continue.');
  expect(label.getBoundingClientRect().top).toBe(top);
  await expectAccessible(screen.container);
});

test('shows its help text, and an error in place of it', async () => {
  const checkbox = (error?: string) => (
    <Checkbox help="Applies to administrators." error={error}>
      Require two-factor
    </Checkbox>
  );
  const screen = await render(checkbox());
  const control = screen.getByRole('checkbox', { name: 'Require two-factor' });
  await expect
    .element(control)
    .toHaveAccessibleDescription('Applies to administrators.');
  await expectAccessible(screen.container);

  await screen.rerender(checkbox('Connect a provider first.'));
  await expect
    .element(control)
    .toHaveAccessibleDescription('Connect a provider first.');
  await expect
    .element(screen.getByText('Applies to administrators.'))
    .not.toBeInTheDocument();
});

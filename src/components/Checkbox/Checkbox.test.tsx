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

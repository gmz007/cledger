import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Tabs, Textarea } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

test('moves with the arrow keys, and never opens a disabled tab', async () => {
  const onChange = vi.fn();
  const screen = await render(
    <Tabs
      label="Ticket"
      items={[
        { value: 'detail', label: 'Detail', content: 'The certificate' },
        { value: 'files', label: 'Files', content: 'None', disabled: true },
        { value: 'activity', label: 'Activity', content: '3 replies' },
      ]}
      onChange={onChange}
    />,
  );
  await expect.element(screen.getByText('The certificate')).toBeVisible();
  await expectAccessible(screen.container);

  await screen.getByRole('tab', { name: 'Detail' }).click();
  await userEvent.keyboard('{ArrowRight}{ArrowRight}');

  await expect.element(screen.getByText('3 replies')).toBeVisible();
  await expect.element(screen.getByText('The certificate')).not.toBeVisible();
  expect(onChange).toHaveBeenLastCalledWith('activity');
  expect(onChange).not.toHaveBeenCalledWith('files');
});

test('keeps what was typed in a tab', async () => {
  const screen = await render(
    <Tabs
      label="Ticket"
      items={[
        {
          value: 'reply',
          label: 'Reply',
          content: <Textarea aria-label="Message" />,
        },
        { value: 'activity', label: 'Activity', content: '3 replies' },
      ]}
    />,
  );

  await screen.getByRole('textbox').fill('The certificate was replaced.');
  await screen.getByRole('tab', { name: 'Activity' }).click();
  await screen.getByRole('tab', { name: 'Reply' }).click();
  await expect
    .element(screen.getByRole('textbox'))
    .toHaveValue('The certificate was replaced.');
});

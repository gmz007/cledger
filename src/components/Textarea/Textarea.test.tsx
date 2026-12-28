import { createRef } from 'react';
import { expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { Field, Textarea } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

test('takes its label and error from a Field', async () => {
  const screen = await render(
    <Field label="Reason" error="Say why the account is closing.">
      <Textarea />
    </Field>,
  );
  const textarea = screen.getByRole('textbox', { name: 'Reason' });

  expect(textarea.element().tagName).toBe('TEXTAREA');
  await expect.element(textarea).toHaveAttribute('aria-invalid', 'true');
  await expect
    .element(textarea)
    .toHaveAccessibleDescription('Say why the account is closing.');
  await expectAccessible(screen.container);
});

test('takes several lines, a ref and the usual attributes', async () => {
  const ref = createRef<HTMLTextAreaElement>();
  const onChange = vi.fn();
  const screen = await render(
    <form data-testid="form">
      <Textarea
        ref={ref}
        aria-label="Reason"
        name="reason"
        rows={5}
        maxLength={50}
        onChange={(event) => onChange(event.target.value)}
      />
    </form>,
  );

  await screen.getByRole('textbox').fill('Contract ended.\nNo renewal.');

  expect(onChange).toHaveBeenLastCalledWith('Contract ended.\nNo renewal.');
  expect(ref.current!.rows).toBe(5);
  expect(ref.current!.maxLength).toBe(50);
  const form = screen.getByTestId('form').element() as HTMLFormElement;
  // Forms send line breaks as CRLF, but FormData reads them as typed.
  expect(new FormData(form).get('reason')).toBe('Contract ended.\nNo renewal.');
});

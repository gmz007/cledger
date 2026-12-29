import { createRef, useState, type FormEvent } from 'react';
import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Button, Combobox, Field, Modal } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

const items = [
  { value: 'bx-1040', label: 'Corrugated box, 400 mm', detail: 'BX-1040' },
  { value: 'bx-1060', label: 'Corrugated box, 600 mm', detail: 'BX-1060' },
  { value: 'tp-2201', label: 'Packing tape', detail: 'TP-2201' },
  { value: 'pl-1208', label: 'Pallet', detail: 'PL-1208', disabled: true },
] as const;

test('finds an option by any of its words and picks it with Enter', async () => {
  const onChange = vi.fn();
  const screen = await render(
    <Combobox aria-label="Item" options={items} onChange={onChange} />,
  );
  const combobox = screen.getByRole('combobox', { name: 'Item' });
  const options = screen.getByRole('option');

  await userEvent.type(combobox, 'box 600');
  await expect
    .element(options)
    .toHaveTextContent('Corrugated box, 600 mm BX-1060');
  await expectAccessible();
  await userEvent.keyboard('{Enter}');

  expect(onChange).toHaveBeenCalledExactlyOnceWith('bx-1060');
  await expect.element(combobox).toHaveValue('Corrugated box, 600 mm');
  await expect.element(combobox).toHaveFocus();
  await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
});

test('finds an option by its detail and picks it with the mouse', async () => {
  const onChange = vi.fn();
  const screen = await render(
    <Combobox aria-label="Item" options={items} onChange={onChange} />,
  );

  await userEvent.type(screen.getByRole('combobox'), 'tp-22');
  await screen.getByRole('option', { name: 'Packing tape TP-2201' }).click();

  expect(onChange).toHaveBeenCalledExactlyOnceWith('tp-2201');
});

test('opens with every option, and typing replaces the last choice', async () => {
  const screen = await render(
    <Combobox aria-label="Item" options={items} defaultValue="bx-1060" />,
  );
  const combobox = screen.getByRole('combobox');

  await combobox.click();
  await expect.element(screen.getByRole('option')).toHaveLength(4);
  await expect
    .element(screen.getByRole('option', { selected: true }))
    .toHaveAccessibleName('Corrugated box, 600 mm BX-1060');
  await userEvent.keyboard('tape');

  await expect.element(combobox).toHaveValue('tape');
  await expect
    .element(screen.getByRole('option'))
    .toHaveTextContent('Packing tape TP-2201');
});

test('opens with the arrow', async () => {
  const screen = await render(
    <Combobox aria-label="Item" options={items} defaultValue="bx-1060" />,
  );

  await screen.getByRole('button', { name: 'Show options' }).click();
  await expect.element(screen.getByRole('option')).toHaveLength(4);
  await userEvent.keyboard('tape');

  await expect.element(screen.getByRole('combobox')).toHaveValue('tape');
});

test('puts the last choice back on leaving without a new one', async () => {
  const onChange = vi.fn();
  const onBlur = vi.fn();
  const screen = await render(
    <>
      <Combobox
        aria-label="Item"
        options={items}
        defaultValue="bx-1060"
        onChange={onChange}
        onBlur={onBlur}
      />
      <Button>Next</Button>
    </>,
  );
  const combobox = screen.getByRole('combobox');

  await combobox.click();
  await userEvent.keyboard('crate');
  await expect.element(screen.getByText('No matches')).toBeVisible();
  expect(onBlur).not.toHaveBeenCalled();
  await userEvent.tab();

  await expect.element(combobox).toHaveValue('Corrugated box, 600 mm');
  await expect
    .element(screen.getByRole('button', { name: 'Next' }))
    .toHaveFocus();
  expect(onBlur).toHaveBeenCalledOnce();
  expect(onChange).not.toHaveBeenCalled();
});

test('deleting the text removes the choice', async () => {
  const onChange = vi.fn();
  const screen = await render(
    <Combobox
      aria-label="Item"
      options={items}
      defaultValue="bx-1060"
      onChange={onChange}
    />,
  );

  await screen.getByRole('combobox').clear();
  expect(onChange).toHaveBeenCalledExactlyOnceWith(null);
  await userEvent.tab();

  await expect.element(screen.getByRole('combobox')).toHaveValue('');
});

test('clears after each choice while the app keeps the value at null', async () => {
  function Order() {
    const [added, setAdded] = useState<string[]>([]);
    return (
      <>
        <Combobox
          aria-label="Add an item"
          options={items.filter(({ value }) => !added.includes(value))}
          value={null}
          onChange={(value) => value && setAdded([...added, value])}
        />
        <output>{added.join()}</output>
      </>
    );
  }
  const screen = await render(<Order />);
  const combobox = screen.getByRole('combobox');

  await userEvent.type(combobox, '600{Enter}');
  await expect.element(combobox).toHaveValue('');
  await userEvent.type(combobox, 'tape{Enter}');

  await expect.element(combobox).toHaveValue('');
  await expect
    .element(screen.getByRole('status'))
    .toHaveTextContent('bx-1060,tp-2201');
});

test('Escape closes the list, then a surrounding modal, and keeps the choice', async () => {
  const onChange = vi.fn();
  const onClose = vi.fn();
  const screen = await render(
    <Modal open title="Edit order" onClose={onClose}>
      <Combobox
        aria-label="Item"
        options={items}
        defaultValue="bx-1060"
        onChange={onChange}
      />
    </Modal>,
  );
  const combobox = screen.getByRole('combobox');

  await combobox.click();
  await expect.element(screen.getByRole('listbox')).toBeVisible();
  await userEvent.keyboard('{Escape}');
  await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
  expect(onClose).not.toHaveBeenCalled();

  await userEvent.keyboard('{Escape}');
  expect(onClose).toHaveBeenCalledOnce();
  await expect.element(combobox).toHaveValue('Corrugated box, 600 mm');
  expect(onChange).not.toHaveBeenCalled();
});

test('does not pick a disabled option', async () => {
  const onChange = vi.fn();
  const screen = await render(
    <Combobox aria-label="Item" options={items} onChange={onChange} />,
  );

  await userEvent.type(screen.getByRole('combobox'), 'pallet{Enter}');

  await expect
    .element(screen.getByRole('option'))
    .toHaveAttribute('aria-disabled', 'true');
  expect(onChange).not.toHaveBeenCalled();
});

test('does not open while disabled', async () => {
  const screen = await render(
    <Combobox aria-label="Item" options={items} disabled />,
  );

  await screen.getByRole('combobox').click({ force: true });
  await screen.getByRole('button').click({ force: true });

  await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
});

test('takes its label and error from a Field, and a ref and attributes', async () => {
  const ref = createRef<HTMLInputElement>();
  const screen = await render(
    <Field label="Item" error="Choose an item.">
      <Combobox ref={ref} id="item" data-testid="item" options={items} />
    </Field>,
  );
  const combobox = screen.getByRole('combobox', { name: 'Item' });

  await expect.element(combobox).toHaveAttribute('id', 'item');
  await expect.element(combobox).toHaveAttribute('data-testid', 'item');
  await expect.element(combobox).toHaveAttribute('aria-invalid', 'true');
  await expect.element(combobox).toHaveAccessibleDescription('Choose an item.');
  await expectAccessible(screen.container);
  ref.current!.focus();
  await expect.element(combobox).toHaveFocus();
});

test('sends its value with a form, and goes back to it on reset', async () => {
  const screen = await render(
    <form data-testid="form">
      <Combobox
        aria-label="Item"
        name="item"
        options={items}
        defaultValue="bx-1060"
      />
      <Button type="reset">Reset</Button>
    </form>,
  );
  const form = screen.getByTestId('form').element() as HTMLFormElement;
  const combobox = screen.getByRole('combobox');
  expect(new FormData(form).get('item')).toBe('bx-1060');

  await combobox.click();
  await userEvent.keyboard('tape{Enter}');
  await expect.poll(() => new FormData(form).get('item')).toBe('tp-2201');
  await screen.getByRole('button', { name: 'Reset' }).click();

  await expect.poll(() => new FormData(form).get('item')).toBe('bx-1060');
  await expect.element(combobox).toHaveValue('Corrugated box, 600 mm');
});

test('submits a form only with a required choice, and not while searching', async () => {
  const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
  const screen = await render(
    <form onSubmit={onSubmit}>
      <Combobox aria-label="Item" name="item" options={items} required />
      <Button type="submit">Save</Button>
    </form>,
  );
  const combobox = screen.getByRole('combobox');
  const save = screen.getByRole('button', { name: 'Save' });

  await save.click();
  expect(onSubmit).not.toHaveBeenCalled();
  await expect.element(combobox).toHaveFocus();

  await userEvent.keyboard('tape{Enter}');
  await expect.element(combobox).toHaveValue('Packing tape');
  await combobox.click();
  await userEvent.keyboard('crate{Enter}');
  await expect.element(combobox).toHaveValue('Packing tape');
  expect(onSubmit).not.toHaveBeenCalled();

  await userEvent.keyboard('{Enter}');
  await expect.poll(() => onSubmit.mock.calls.length).toBe(1);
});

test('says so when there are no options', async () => {
  const screen = await render(<Combobox aria-label="Item" options={[]} />);

  await screen.getByRole('combobox').click();

  await expect.element(screen.getByText('No options')).toBeVisible();
  await expectAccessible();
});

test('shows a choice that is cut off in full on hover', async () => {
  const label = 'Direct thermal labels, 100 × 150 mm, on a large roll';
  const screen = await render(
    <div style={{ width: 160 }}>
      <Combobox
        aria-label="Item"
        options={[{ value: 'labels', label }]}
        defaultValue="labels"
      />
    </div>,
  );
  const combobox = screen.getByRole('combobox');

  await combobox.hover();

  await expect.element(combobox).toHaveAttribute('title', label);
});

test('Tab picks the highlighted option after a search only', async () => {
  const onChange = vi.fn();
  const screen = await render(
    <>
      <Combobox aria-label="Item" options={items} onChange={onChange} />
      <Button>Next</Button>
    </>,
  );
  const combobox = screen.getByRole('combobox');
  const next = screen.getByRole('button', { name: 'Next' });

  await combobox.click();
  await userEvent.keyboard('{ArrowDown}');
  await userEvent.tab();
  await expect.element(next).toHaveFocus();
  expect(onChange).not.toHaveBeenCalled();

  await userEvent.type(combobox, 'tape');
  await expect
    .element(screen.getByRole('option'))
    .toHaveTextContent('Packing tape TP-2201');
  await userEvent.tab();
  expect(onChange).toHaveBeenCalledExactlyOnceWith('tp-2201');
  await expect.element(combobox).toHaveValue('Packing tape');
  await expect.element(next).toHaveFocus();
  await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
});

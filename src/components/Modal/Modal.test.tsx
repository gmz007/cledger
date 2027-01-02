import { useState, type ReactNode } from 'react';
import { expect, test, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import {
  Button,
  Field,
  FieldRows,
  Input,
  Modal,
  RadioGroup,
  Select,
  Table,
} from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

function Example({ children }: { children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open</Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Change plan"
        description="3 accounts affected"
        footer={<Button onClick={() => setOpen(false)}>Cancel</Button>}
      >
        {children}
      </Modal>
    </>
  );
}

const form = (
  <>
    <Field label="Plan">
      <Select options={[{ value: 'growth', label: 'Growth' }]} />
    </Field>
    <Field label="Reason">
      <Input />
    </Field>
  </>
);

test('is named and described, and focuses the first field', async () => {
  const screen = await render(<Example>{form}</Example>);

  await screen.getByRole('button', { name: 'Open' }).click();

  const modal = screen.getByRole('dialog', { name: 'Change plan' });
  await expect
    .element(modal)
    .toHaveAccessibleDescription('3 accounts affected');
  await expect.element(screen.getByRole('combobox')).toHaveFocus();
  await expectAccessible();
});

test.for([
  { picked: undefined, focused: 'Card' },
  { picked: 'transfer', focused: 'Bank transfer' },
])('focuses $focused in a group of options', async ({ picked, focused }) => {
  const screen = await render(
    <Example>
      <RadioGroup
        aria-label="Pay by"
        defaultValue={picked}
        options={[
          { value: 'card', label: 'Card' },
          { value: 'transfer', label: 'Bank transfer' },
        ]}
      />
      <Input aria-label="Reference" />
    </Example>,
  );

  await screen.getByRole('button', { name: 'Open' }).click();

  await expect
    .element(screen.getByRole('radio', { name: focused }))
    .toHaveFocus();
});

test('focuses the modal itself when it has no fields', async () => {
  const screen = await render(<Example>Nothing to fill in.</Example>);

  await screen.getByRole('button', { name: 'Open' }).click();

  await expect.element(screen.getByRole('dialog')).toHaveFocus();
});

test('keeps Tab inside', async () => {
  const screen = await render(<Example>{form}</Example>);
  await screen.getByRole('button', { name: 'Open' }).click();
  const modal = screen.getByRole('dialog');
  await expect.element(screen.getByRole('combobox')).toHaveFocus();

  for (let press = 0; press < 6; press++) {
    await userEvent.tab();
    await expect
      .poll(() => modal.element().contains(document.activeElement))
      .toBe(true);
  }
});

test('Escape closes an open select first, then the modal', async () => {
  const screen = await render(<Example>{form}</Example>);
  const opener = screen.getByRole('button', { name: 'Open' });
  await opener.click();
  await screen.getByRole('combobox').click();
  // Clicking it proves the list sits above the modal.
  await screen.getByRole('option', { name: 'Growth' }).click();
  await screen.getByRole('combobox').click();
  await expect.element(screen.getByRole('listbox')).toBeVisible();

  await userEvent.keyboard('{Escape}');
  await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
  await expect.element(screen.getByRole('dialog')).toBeVisible();

  await userEvent.keyboard('{Escape}');
  await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
  await expect.element(opener).toHaveFocus();
});

test('closes from the close button', async () => {
  const screen = await render(<Example>{form}</Example>);
  await screen.getByRole('button', { name: 'Open' }).click();

  await screen.getByRole('button', { name: 'Close' }).click();

  await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
});

test('closes on a click outside', async () => {
  const screen = await render(<Example>{form}</Example>);
  await screen.getByRole('button', { name: 'Open' }).click();
  await expect.element(screen.getByRole('dialog')).toBeVisible();

  await userEvent.click(document.body, {
    position: { x: 5, y: 5 },
    force: true,
  });

  await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
});

test('stays open on a click outside when the app asks for it', async () => {
  const onClose = vi.fn();
  const screen = await render(
    <Modal open onClose={onClose} closeOnOutsideClick={false} title="New key">
      This key is shown only now.
    </Modal>,
  );
  await expect.element(screen.getByRole('dialog')).toBeVisible();

  await userEvent.click(document.body, {
    position: { x: 5, y: 5 },
    force: true,
  });
  expect(onClose).not.toHaveBeenCalled();

  await userEvent.keyboard('{Escape}');
  expect(onClose).toHaveBeenCalledOnce();
});

test('a click outside does not discard what has been filled in', async () => {
  const screen = await render(<Example>{form}</Example>);
  const open = screen.getByRole('button', { name: 'Open' });
  const modal = screen.getByRole('dialog');
  const reason = screen.getByRole('textbox', { name: 'Reason' });

  await open.click();
  await userEvent.type(reason, 'More seats');
  await userEvent.click(document.body, { position: { x: 5, y: 5 } });
  await expect.element(reason).toHaveValue('More seats');

  // Back to how it was, there is nothing to lose.
  await userEvent.clear(reason);
  await userEvent.click(document.body, { position: { x: 5, y: 5 } });
  await expect.element(modal).not.toBeInTheDocument();

  await open.click();
  await screen.getByRole('combobox', { name: 'Plan' }).click();
  await screen.getByRole('option', { name: 'Growth' }).click();
  await expect.element(screen.getByRole('listbox')).not.toBeInTheDocument();
  await userEvent.click(document.body, { position: { x: 5, y: 5 } });
  await expect.element(modal).toBeVisible();

  await userEvent.keyboard('{Escape}');
  await expect.element(modal).not.toBeInTheDocument();
});

test('a click outside does not discard that a row was removed', async () => {
  function Lines() {
    const [lines, setLines] = useState(['seats', 'support']);
    return (
      <FieldRows
        label="Lines"
        itemName="line"
        columns={[
          {
            key: 'name',
            title: 'Name',
            render: (line) => <Input defaultValue={line} />,
          },
        ]}
        data={lines}
        rowKey={(line) => line}
        onAdd={() => {}}
        onRemove={(line) => setLines(lines.filter((other) => other !== line))}
      />
    );
  }
  const screen = await render(
    <Example>
      <Lines />
    </Example>,
  );
  await screen.getByRole('button', { name: 'Open' }).click();
  await screen.getByRole('button', { name: 'Remove line 2' }).click();

  await userEvent.click(document.body, { position: { x: 5, y: 5 } });

  await expect.element(screen.getByRole('dialog')).toBeVisible();
  await expect.element(screen.getByRole('textbox')).toHaveValue('seats');
});

test('keeps the title and actions in view while the content scrolls', async () => {
  const screen = await render(
    <Example>
      <div style={{ height: 3000 }}>Terms</div>
    </Example>,
  );
  await screen.getByRole('button', { name: 'Open' }).click();
  const cancel = screen.getByRole('button', { name: 'Cancel' });

  await expect.element(cancel).toBeInViewport({ ratio: 1 });
  screen.getByText('Terms').element().scrollIntoView({ block: 'end' });
  await expect.element(cancel).toBeInViewport({ ratio: 1 });
  await expect
    .element(screen.getByRole('heading', { name: 'Change plan' }))
    .toBeInViewport({ ratio: 1 });
});

test('keeps its header above that of a table', async () => {
  const screen = await render(
    <Example>
      <Table
        label="Accounts"
        columns={[{ key: 'id', title: 'ID' }]}
        data={[{ id: 'ACC-1' }]}
        rowKey={({ id }) => id}
        maxHeight={200}
      />
      <div style={{ height: 3000 }} />
    </Example>,
  );
  await screen.getByRole('button', { name: 'Open' }).click();
  const title = screen.getByRole('heading', { name: 'Change plan' }).element();
  const tableHeader = screen.getByRole('columnheader').element();
  const topOf = (element: Element) => element.getBoundingClientRect().top;

  // The title moves too at first, until it reaches the top of the window.
  const scroller = title.closest('[role="dialog"]')!.parentElement!;
  scroller.scrollTop = 200;
  scroller.scrollTop += topOf(tableHeader) - topOf(title);
  // Safari scrolls by whole pixels.
  expect(Math.abs(topOf(tableHeader) - topOf(title))).toBeLessThan(2);

  const { left, top, height } = title.getBoundingClientRect();
  expect(document.elementFromPoint(left + 5, top + height / 2)).toBe(title);
});

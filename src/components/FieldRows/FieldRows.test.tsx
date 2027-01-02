import { useState } from 'react';
import { expect, test } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { FieldRows, Input, Modal } from 'cledger';
import { expectAccessible } from '../../test/accessibility.js';

interface Item {
  id: number;
  work: string;
  price: string;
}

const twoItems = [
  { id: 1, work: 'Import', price: '900' },
  { id: 2, work: 'Training', price: '' },
];

/** Keeps the rows, as an app would. */
function Items({ initial = twoItems }: { initial?: Item[] }) {
  const [items, setItems] = useState(initial);
  const [nextId, setNextId] = useState(3);
  const field = (item: Item, name: 'work' | 'price') => (
    <Input
      value={item[name]}
      onChange={(event) =>
        setItems(
          items.map((other) =>
            other === item ? { ...item, [name]: event.target.value } : other,
          ),
        )
      }
    />
  );

  return (
    <FieldRows
      label="Items"
      data={items}
      rowKey={(item) => String(item.id)}
      onAdd={() => {
        setItems([...items, { id: nextId, work: '', price: '0' }]);
        setNextId(nextId + 1);
      }}
      onRemove={(removed) => setItems(items.filter((item) => item !== removed))}
      columns={[
        { key: 'work', title: 'Work', render: (item) => field(item, 'work') },
        {
          key: 'price',
          title: 'Price',
          width: 84,
          error: (item) => !item.price && 'Give a price.',
          render: (item) => field(item, 'price'),
        },
        {
          key: 'amount',
          title: 'Amount',
          width: 64,
          render: (item) => `$${item.price}`,
        },
      ]}
    />
  );
}

const box = (element: Element) => element.getBoundingClientRect();

test('names every field by its row and column', async () => {
  const screen = await render(<Items />);
  const second = screen
    .getByRole('group', { name: 'Items' })
    .getByRole('group', { name: 'item 2' });

  await expect
    .element(second.getByRole('textbox', { name: 'Work' }))
    .toHaveValue('Training');
  await expectAccessible(screen.container);
});

test('links an error to its field and shows it below the row', async () => {
  const screen = await render(<Items />);
  const price = screen.getByRole('textbox', { name: 'Price' }).nth(1);

  await expect.element(price).toBeInvalid();
  await expect.element(price).toHaveAccessibleDescription('Give a price.');
  await expect
    .element(screen.getByRole('textbox', { name: 'Price' }).first())
    .toBeValid();

  const row = box(screen.getByRole('group', { name: 'item 2' }).element());
  const message = box(screen.getByText('Give a price.').element());
  expect(message.top).toBeGreaterThanOrEqual(box(price.element()).bottom);
  expect(message.left).toBe(row.left);
});

test('moves the focus to the first field of a new row', async () => {
  const screen = await render(<Items />);

  await userEvent.click(screen.getByRole('button', { name: 'Add item' }));

  const third = screen.getByRole('group', { name: 'item 3' });
  await expect
    .element(third.getByRole('textbox', { name: 'Work' }))
    .toHaveFocus();
});

test('keeps the focus near a row that is removed', async () => {
  const screen = await render(<Items />);
  const remove = (number: number) =>
    screen.getByRole('button', { name: `Remove item ${number}` });
  await userEvent.click(screen.getByRole('button', { name: 'Add item' }));

  // The next row, which takes the number of the one that is gone.
  await userEvent.click(remove(1));
  await expect.element(remove(1)).toHaveFocus();
  await expect
    .element(screen.getByRole('textbox', { name: 'Work' }).first())
    .toHaveValue('Training');

  // There is no next row after the last, so the one before.
  await userEvent.click(remove(2));
  await expect.element(remove(1)).toHaveFocus();

  await userEvent.click(remove(1));
  await expect
    .element(screen.getByRole('button', { name: 'Add item' }))
    .toHaveFocus();
  await expect.element(screen.getByText('Work')).not.toBeInTheDocument();
});

test('keeps the focus in a field while its row is edited', async () => {
  const screen = await render(<Items />);
  const work = screen.getByRole('textbox', { name: 'Work' }).first();

  await userEvent.click(work);
  await userEvent.keyboard(' of people');

  await expect.element(work).toHaveValue('Import of people');
  await expect.element(work).toHaveFocus();
});

test('lines the fields up below their titles', async () => {
  await page.viewport(800, 600);
  const screen = await render(<Items />);
  const title = screen.container.querySelector(
    '[aria-hidden] > :nth-child(2)',
  )!;
  const price = screen.getByRole('textbox', { name: 'Price' });

  expect(box(title).left).toBe(
    box(price.first().element().parentElement!).left,
  );
  // An input is wider than this by itself, and would cover the next column.
  expect(box(price.first().element().parentElement!).width).toBe(84);
  expect(box(price.first().element()).left).toBe(
    box(price.nth(1).element()).left,
  );
});

test('stacks a row that has little room', async () => {
  const screen = await render(
    <div style={{ width: 320 }}>
      <Items />
    </div>,
  );
  const row = screen.getByRole('group', { name: 'item 1' });
  const work = box(row.getByRole('textbox', { name: 'Work' }).element());
  const price = box(row.getByRole('textbox', { name: 'Price' }).element());
  const remove = box(row.getByRole('button').element());

  expect(price.top).toBeGreaterThan(work.bottom);
  expect(remove.left).toBeGreaterThan(work.right);
  expect(Math.abs(remove.bottom - work.bottom)).toBeLessThanOrEqual(1);
  await expect.element(row.getByText('Price')).toBeVisible();
  expect(box(row.getByText('Price').element()).width).toBeGreaterThan(20);
});

test('moves the focus to a new row inside a modal', async () => {
  const screen = await render(
    <Modal open onClose={() => {}} title="New invoice">
      <Items />
    </Modal>,
  );

  await userEvent.click(screen.getByRole('button', { name: 'Add item' }));
  await expect
    .element(
      screen
        .getByRole('group', { name: 'item 3' })
        .getByRole('textbox', { name: 'Work' }),
    )
    .toHaveFocus();

  await userEvent.click(screen.getByRole('button', { name: 'Remove item 3' }));
  await expect
    .element(screen.getByRole('button', { name: 'Remove item 2' }))
    .toHaveFocus();
});

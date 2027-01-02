import { useState } from 'react';
import { Button, FieldRows, Input, useErrorFocus } from 'cledger';

interface Item {
  id: number;
  work: string;
  days: string;
  price: string;
}

const invoiceItems: Item[] = [
  { id: 1, work: 'Import of 620 people', days: '1', price: '900' },
  { id: 2, work: 'Training day in Savannah', days: '3', price: '1200' },
];

const amount = (item: Item) =>
  `$${(Number(item.days) * Number(item.price) || 0).toLocaleString('en-US')}`;

export function Items() {
  const [items, setItems] = useState(invoiceItems);
  const [nextId, setNextId] = useState(3);
  const [checked, setChecked] = useState(false);
  const { formRef, focusFirstError } = useErrorFocus();

  const change = (id: number, values: Partial<Item>) =>
    setItems(
      items.map((item) => (item.id === id ? { ...item, ...values } : item)),
    );

  return (
    <form
      ref={formRef}
      onSubmit={(event) => {
        event.preventDefault();
        setChecked(true);
        focusFirstError();
      }}
    >
      <FieldRows
        label="Items"
        data={items}
        rowKey={(item) => String(item.id)}
        onAdd={() => {
          setItems([...items, { id: nextId, work: '', days: '1', price: '' }]);
          setNextId(nextId + 1);
          setChecked(false);
        }}
        onRemove={(removed) =>
          setItems(items.filter((item) => item !== removed))
        }
        columns={[
          {
            key: 'work',
            title: 'Work',
            error: (item) => checked && !item.work && 'Say what the work was.',
            render: (item) => (
              <Input
                value={item.work}
                onChange={(event) =>
                  change(item.id, { work: event.target.value })
                }
              />
            ),
          },
          {
            key: 'days',
            title: 'Days',
            width: 60,
            render: (item) => (
              <Input
                mono
                inputMode="decimal"
                value={item.days}
                onChange={(event) =>
                  change(item.id, { days: event.target.value })
                }
              />
            ),
          },
          {
            key: 'price',
            title: 'Price',
            width: 84,
            error: (item) =>
              checked && !item.price && 'Give a price, or 0 if it’s free.',
            render: (item) => (
              <Input
                mono
                inputMode="decimal"
                value={item.price}
                onChange={(event) =>
                  change(item.id, { price: event.target.value })
                }
              />
            ),
          },
          {
            key: 'amount',
            title: 'Amount',
            width: 64,
            mono: true,
            render: amount,
          },
        ]}
      />
      <Button type="submit">Check items</Button>
    </form>
  );
}

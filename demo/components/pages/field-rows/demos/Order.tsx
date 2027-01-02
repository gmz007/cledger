import { useState } from 'react';
import { Combobox, FieldRows, Input } from 'cledger';

const stock = new Map([
  ['BX-1060', 410],
  ['TP-2201', 96],
]);

const products = [
  { value: 'BX-1060', label: 'Carton, 60 cm', detail: 'BX-1060' },
  { value: 'TP-2201', label: 'Packing tape', detail: 'TP-2201' },
];

interface Line {
  id: number;
  sku: string | null;
  quantity: string;
}

const inStock = ({ sku }: Line) => (sku ? stock.get(sku) : undefined);

function tooMany(line: Line) {
  const available = inStock(line);
  return (
    available !== undefined &&
    Number(line.quantity) > available &&
    `Order ${available} or fewer.`
  );
}

export function Order() {
  const [lines, setLines] = useState<Line[]>([]);
  const [nextId, setNextId] = useState(1);

  const change = (id: number, values: Partial<Line>) =>
    setLines(
      lines.map((line) => (line.id === id ? { ...line, ...values } : line)),
    );

  return (
    <FieldRows
      label="Products"
      itemName="product"
      data={lines}
      rowKey={(line) => String(line.id)}
      onAdd={() => {
        setLines([...lines, { id: nextId, sku: null, quantity: '1' }]);
        setNextId(nextId + 1);
      }}
      onRemove={(removed) => setLines(lines.filter((line) => line !== removed))}
      columns={[
        {
          key: 'product',
          title: 'Product',
          render: (line) => (
            <Combobox
              options={products}
              value={line.sku}
              placeholder="Find by name or SKU"
              onChange={(sku) => change(line.id, { sku })}
            />
          ),
        },
        {
          key: 'quantity',
          title: 'Quantity',
          width: 84,
          error: tooMany,
          render: (line) => (
            <Input
              mono
              inputMode="numeric"
              value={line.quantity}
              onChange={(event) =>
                change(line.id, { quantity: event.target.value })
              }
            />
          ),
        },
        {
          key: 'stock',
          title: 'In stock',
          width: 64,
          mono: true,
          render: (line) => inStock(line) ?? '—',
        },
      ]}
    />
  );
}

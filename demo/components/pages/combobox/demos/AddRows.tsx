import { useState } from 'react';
import { Combobox, Table } from 'cledger';
import { itemOptions, items } from './items';

export function AddRows() {
  const [skus, setSkus] = useState<string[]>(['TP-2201']);

  return (
    <>
      <Table
        label="Order items"
        data={items.filter(({ sku }) => skus.includes(sku))}
        rowKey={(item) => item.sku}
        columns={[
          { key: 'name', title: 'Item' },
          { key: 'sku', title: 'SKU', mono: true, width: 110 },
        ]}
      />
      <Combobox
        aria-label="Add an item"
        options={itemOptions.filter(({ value }) => !skus.includes(value))}
        value={null}
        placeholder="Add an item by name or SKU"
        onChange={(sku) => {
          if (sku) setSkus([...skus, sku]);
        }}
      />
    </>
  );
}

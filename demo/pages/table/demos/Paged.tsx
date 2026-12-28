import { useState } from 'react';
import { Switch, Table } from 'cledger';

const invoices = Array.from({ length: 48 }, (_, index) => ({
  id: `INV-${90412 - index}`,
  account: ['Halliwell Freight', 'Corbel Retail Group', 'Ardent Health'][
    index % 3
  ]!,
  amount: 1200 + ((index * 737) % 9000),
}));

export function Paged() {
  const [loading, setLoading] = useState(false);

  return (
    <>
      <Switch
        checked={loading}
        onChange={(event) => setLoading(event.target.checked)}
      >
        Loading
      </Switch>
      <Table
        label="Invoices"
        density="compact"
        pageSize={6}
        loading={loading}
        columns={[
          { key: 'id', title: 'Invoice', mono: true },
          { key: 'account', title: 'Account' },
          {
            key: 'amount',
            title: 'Amount',
            mono: true,
            render: (invoice) => `$${invoice.amount.toLocaleString('en-US')}`,
            compare: (a, b) => a.amount - b.amount,
          },
        ]}
        data={invoices}
        rowKey={(invoice) => invoice.id}
      />
    </>
  );
}

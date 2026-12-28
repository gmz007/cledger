import { useState } from 'react';
import { Button, Table, type TableColumn } from 'cledger';
import { accounts, type Account } from './accounts';

const columns: TableColumn<Account>[] = [
  {
    key: 'name',
    title: 'Account',
    width: '32%',
    secondary: (account) => account.id,
    compare: (a, b) => a.name.localeCompare(b.name),
  },
  { key: 'owner', title: 'Owner' },
  { key: 'plan', title: 'Plan' },
  {
    key: 'seats',
    title: 'Seats',
    mono: true,
    render: (account) => account.seats.toLocaleString('en-US'),
    compare: (a, b) => a.seats - b.seats,
  },
];

export function Selection() {
  const [selected, setSelected] = useState<string[]>(['ACC-4302']);

  return (
    <Table
      label="Accounts"
      columns={columns}
      data={accounts}
      rowKey={(account) => account.id}
      selectedKeys={selected}
      onSelectionChange={setSelected}
      selectionActions={
        <Button variant="text" onClick={() => setSelected([])}>
          Clear selection
        </Button>
      }
    />
  );
}

import { useState } from 'react';
import { Input, Panel, Table } from 'cledger';

const usage = [
  { account: 'Halliwell Freight', calls: '61.4M', overage: '$4.2K' },
  { account: 'Ardent Health Systems', calls: '54.8M', overage: null },
  { account: 'Corbel Retail Group', calls: '39.2M', overage: null },
];

export function WithTable() {
  const [query, setQuery] = useState('');

  return (
    <Panel title="Highest consumption" extra="30-day window" flush>
      <div className="filters">
        <Input
          aria-label="Search accounts"
          placeholder="Search accounts…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <Table
        label="Highest consumption"
        density="compact"
        columns={[
          { key: 'account', title: 'Account' },
          { key: 'calls', title: 'API calls', mono: true },
          { key: 'overage', title: 'Overage', mono: true },
        ]}
        data={usage.filter(({ account }) =>
          account.toLowerCase().includes(query.toLowerCase()),
        )}
        rowKey={(row) => row.account}
        empty="No accounts match this search"
      />
    </Panel>
  );
}

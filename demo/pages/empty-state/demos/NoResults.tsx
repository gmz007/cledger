import { useState } from 'react';
import { Button, EmptyState, Input, Table } from 'cledger';

const accounts = [
  { id: 'ACC-4471', name: 'Halliwell Freight', owner: 'J. Okafor' },
  { id: 'ACC-4302', name: 'Ardent Health Systems', owner: 'R. Sandoval' },
];

export function NoResults() {
  const [query, setQuery] = useState('poulson');
  const matches = accounts.filter(({ name }) =>
    name.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <>
      <Input
        aria-label="Search accounts"
        placeholder="Search accounts…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <Table
        label="Accounts"
        columns={[
          { key: 'name', title: 'Account' },
          { key: 'owner', title: 'Owner' },
        ]}
        data={matches}
        rowKey={(account) => account.id}
        empty={
          <EmptyState
            kind="no-results"
            title="No accounts match this search"
            actions={<Button onClick={() => setQuery('')}>Clear search</Button>}
          >
            Nothing contains “{query}”.
          </EmptyState>
        }
      />
    </>
  );
}

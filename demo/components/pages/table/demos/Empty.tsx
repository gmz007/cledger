import { Table } from 'cledger';

export function Empty() {
  return (
    <Table
      label="API keys"
      columns={[
        { key: 'name', title: 'Name' },
        { key: 'created', title: 'Created' },
      ]}
      data={[] as { id: string; name: string; created: string }[]}
      rowKey={(apiKey) => apiKey.id}
      empty="No API keys yet. Create one to connect an integration."
    />
  );
}

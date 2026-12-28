import { ProgressBar, Table } from 'cledger';

const usage = [
  { account: 'Halliwell Freight', calls: '61.4M', quota: 94 },
  { account: 'Corbel Retail Group', calls: '39.2M', quota: 71 },
  { account: 'Linden Pharmaceuticals', calls: '31.7M', quota: 102 },
];

export function InTable() {
  return (
    <Table
      label="Highest consumption"
      density="compact"
      columns={[
        { key: 'account', title: 'Account' },
        { key: 'calls', title: 'API calls', mono: true, width: 140 },
        {
          key: 'quota',
          title: 'Quota used',
          compare: (a, b) => a.quota - b.quota,
          render: (row) => (
            <ProgressBar label={`${row.account} quota`} value={row.quota} />
          ),
        },
      ]}
      data={usage}
      rowKey={(row) => row.account}
    />
  );
}

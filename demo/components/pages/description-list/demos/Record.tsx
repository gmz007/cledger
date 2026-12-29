import { Badge, DescriptionList, Panel } from 'cledger';

export function Record() {
  return (
    <Panel title="Contract">
      <DescriptionList
        items={[
          { label: 'ID', value: 'ACC-4471', mono: true },
          { label: 'Status', value: <Badge status="success">Active</Badge> },
          { label: 'Plan', value: 'Enterprise' },
          { label: 'Seats', value: '1,840', mono: true },
          { label: 'Owner', value: 'J. Okafor' },
          { label: 'Renews', value: '12 Sep 2026', mono: true },
          { label: 'Purchase order', value: null },
        ]}
      />
    </Panel>
  );
}

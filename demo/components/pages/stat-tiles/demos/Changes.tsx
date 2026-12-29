import { StatTiles } from 'cledger';

export function Changes() {
  return (
    <StatTiles
      items={[
        {
          label: 'Recurring revenue',
          value: '$4.82M',
          detail: '+2.1% vs. prior quarter',
          trend: 'good',
        },
        {
          label: 'Active seats',
          value: '18,411',
          detail: '+412 this month',
          trend: 'good',
        },
        {
          label: 'Open tickets',
          value: '237',
          detail: '+18 vs. last week',
          trend: 'bad',
        },
        {
          label: 'Uptime (30d)',
          value: '99.94%',
          detail: 'Target 99.90%',
        },
      ]}
    />
  );
}

import { StatTiles } from 'cledger';

export function Counts() {
  return (
    <StatTiles
      items={[
        { label: 'Active', value: '1,061' },
        { label: 'Onboarding', value: '74' },
        { label: 'Suspended', value: '21' },
      ]}
    />
  );
}

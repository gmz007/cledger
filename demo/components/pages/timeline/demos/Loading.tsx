import { useState } from 'react';
import { Switch, Timeline, type TimelineItem } from 'cledger';

const events: TimelineItem[] = [
  {
    title: 'Role changed to Admin',
    by: 'M. Ferreira',
    date: '31 Aug 2026',
    time: '11:02',
  },
  {
    title: 'Member invited',
    by: 'M. Ferreira',
    date: '31 Aug 2026',
    time: '10:41',
  },
];

export function Loading() {
  const [loading, setLoading] = useState(true);

  return (
    <>
      <Switch
        checked={loading}
        onChange={(event) => setLoading(event.target.checked)}
      >
        Loading
      </Switch>
      <Timeline items={events} loading={loading} loadingItems={2} />
    </>
  );
}

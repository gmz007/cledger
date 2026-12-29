import { Table } from 'cledger';

const events = Array.from({ length: 30 }, (_, index) => ({
  id: `EVT-${4318 - index}`,
  time: `31 Aug 2026 · 14:${String(59 - index).padStart(2, '0')}`,
  actor: index % 3 === 0 ? 'j.okafor' : 'a.whitfield',
  event: index % 4 === 0 ? 'Role updated' : 'Signed in',
}));

export function Compact() {
  return (
    <Table
      label="Audit log"
      density="compact"
      maxHeight={260}
      columns={[
        { key: 'time', title: 'Time', mono: true },
        { key: 'actor', title: 'Actor' },
        { key: 'event', title: 'Event' },
        { key: 'id', title: 'ID', mono: true },
      ]}
      data={events}
      rowKey={(event) => event.id}
    />
  );
}

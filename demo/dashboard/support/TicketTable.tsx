import { Table } from 'cledger';
import { hrefOf } from '../screens';
import { canOpen, type Member } from '../users/members';
import type { Ticket } from './tickets';

/** The tickets of one account. */
export function TicketTable(props: { tickets: Ticket[]; user: Member }) {
  const { tickets, user } = props;
  return (
    <Table
      label="Tickets"
      columns={[
        {
          key: 'subject',
          title: 'Subject',
          width: '40%',
          href: ({ id }) =>
            canOpen(user, 'support') ? hrefOf('support', id) : undefined,
          secondary: ({ id }) => id,
        },
        { key: 'priority', title: 'Priority' },
        { key: 'assignee', title: 'Assignee' },
        { key: 'status', title: 'Status' },
        { key: 'updated', title: 'Updated', mono: true, width: 176 },
      ]}
      data={tickets}
      rowKey={({ id }) => id}
      empty="No tickets yet. Questions from this account appear here."
    />
  );
}

import { Table } from 'cledger';
import { hrefOf } from '../screens';
import { canOpen, type Member } from '../users/members';
import { shortenTime, type Ticket } from './tickets';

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
          width: '38%',
          href: ({ id }) =>
            canOpen(user, 'support') ? hrefOf('support', id) : undefined,
          detail: ({ id }) => id,
        },
        { key: 'priority', title: 'Priority' },
        { key: 'assignee', title: 'Assignee' },
        { key: 'status', title: 'Status' },
        {
          key: 'updated',
          title: 'Updated',
          mono: true,
          width: 92,
          render: ({ updated }) => shortenTime(updated),
        },
      ]}
      data={tickets}
      rowKey={({ id }) => id}
      empty="No tickets yet. Questions from this account appear here."
    />
  );
}

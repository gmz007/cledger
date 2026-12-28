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
          render: ({ id, subject }) =>
            canOpen(user, 'support') ? (
              <a className="record-link" href={hrefOf('support', id)}>
                {subject}
              </a>
            ) : (
              subject
            ),
          secondary: ({ id }) => id,
        },
        { key: 'priority', title: 'Priority' },
        { key: 'assignee', title: 'Assignee' },
        { key: 'status', title: 'Status' },
        { key: 'updated', title: 'Updated', mono: true, width: 148 },
      ]}
      data={tickets}
      rowKey={({ id }) => id}
      empty="No tickets"
    />
  );
}

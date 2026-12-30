import { useQueries } from '@tanstack/react-query';
import { DescriptionList } from 'cledger';
import { invoicesQuery } from '../data/billing';
import { ticketsQuery } from '../data/tickets';
import { daysOverdue } from '../billing/invoices';
import { hrefOf, type ScreenId } from '../screens';
import { LoadingLine } from '../shared/loading';
import { canOpen, type Member } from '../users/members';
import type { Ticket } from './tickets';

/** What else may matter to the customer who wrote. */
export function LinkedRecords(props: { ticket: Ticket; user: Member }) {
  const { ticket, user } = props;
  const [tickets, invoices] = useQueries({
    queries: [ticketsQuery(ticket.accountId), invoicesQuery(ticket.accountId)],
  });

  const otherTickets = tickets.data?.filter(
    ({ id, status }) => id !== ticket.id && status !== 'Closed',
  );
  const overdue = invoices.data?.filter((invoice) => daysOverdue(invoice) > 0);

  function linksTo(screen: ScreenId, records?: { id: string }[]) {
    if (!records) return <LoadingLine width={80} />;
    if (records.length === 0) return null;
    return (
      <span className="links">
        {records.map(({ id }) =>
          canOpen(user, screen) ? (
            <a key={id} href={hrefOf(screen, id)}>
              {id}
            </a>
          ) : (
            <span key={id}>{id}</span>
          ),
        )}
      </span>
    );
  }

  return (
    <DescriptionList
      items={[
        {
          label: 'Other tickets',
          value: linksTo('support', otherTickets),
          mono: true,
        },
        {
          label: 'Overdue invoices',
          value: linksTo('billing', overdue),
          mono: true,
        },
      ]}
    />
  );
}

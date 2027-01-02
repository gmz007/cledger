import { Timeline, type TimelineItem } from 'cledger';
import { useLoad } from '../../shared/useLoad';
import { getEvents } from '../api/auditLog';
import { getTickets } from '../api/tickets';
import { eventNames } from '../audit/events';
import { toTimelineItem } from '../audit/toTimelineItem';
import { hrefOf } from '../screens';
import { canOpen, type Member } from '../users/members';
import type { Invoice } from './invoices';

/** What happened to an invoice, and to the tickets about it. */
export function InvoiceActivity(props: { user: Member; invoice: Invoice }) {
  const { user, invoice } = props;
  const { data, error } = useLoad(
    () =>
      Promise.all([
        getEvents(invoice.accountId),
        getTickets(invoice.accountId),
      ]),
    [invoice.accountId],
  );
  if (error) return <p>Couldn’t load the activity. {error.message}</p>;
  if (!data) return <Timeline items={[]} loading loadingItems={3} />;

  const [events, tickets] = data;
  const ticketIds = tickets
    .filter(({ invoiceId }) => invoiceId === invoice.id)
    .map(({ id }) => id);

  const items = events.flatMap((event): TimelineItem[] => {
    const [record = ''] = event.target.split(', ');
    const name = eventNames[event.event];
    if (record === invoice.id) {
      return [{ ...toTimelineItem(event), title: name }];
    }
    if (!ticketIds.includes(record)) return [];
    const link = canOpen(user, 'support') ? (
      <a href={hrefOf('support', record)}>{record}</a>
    ) : (
      record
    );
    return [
      {
        ...toTimelineItem(event),
        title: (
          <>
            {name} · {link}
          </>
        ),
      },
    ];
  });
  return <Timeline items={items} empty="Nothing since 24 Aug 2026." />;
}

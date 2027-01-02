import { Timeline } from 'cledger';
import { getEvents } from '../api/auditLog';
import { useLoad } from '../../shared/useLoad';
import { eventNames } from '../audit/events';
import { toTimelineItem } from '../audit/toTimelineItem';
import type { Ticket } from './tickets';

/** Everything that happened to a ticket, the newest first. */
export function TicketHistory({ ticket }: { ticket: Ticket }) {
  const { data: events, error } = useLoad(
    () => getEvents(ticket.accountId),
    [ticket.accountId],
  );
  if (error) return <p>Couldn’t load the history. {error.message}</p>;
  if (!events) return <Timeline items={[]} loading loadingItems={3} />;

  const items = events
    .filter(({ target }) => target.split(', ')[0] === ticket.id)
    .filter(({ event }) => event !== 'ticket.create')
    .map((event) => {
      const [, change] = event.target.split(', ');
      const name = eventNames[event.event];
      // The drawer already names the ticket.
      return {
        ...toTimelineItem(event),
        title: change ? `${name} · ${change}` : name,
      };
    });

  // The log only goes back a week, and most tickets are older.
  const opened = ticket.messages[0];
  if (opened) {
    const [date = '', time = ''] = opened.sentAt.split(' · ');
    items.push({ title: 'Ticket opened', by: opened.author, date, time });
  }
  return <Timeline items={items} />;
}

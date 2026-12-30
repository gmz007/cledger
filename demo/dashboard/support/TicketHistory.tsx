import { useQuery } from '@tanstack/react-query';
import { eventsQuery } from '../data/auditLog';
import { LoadingActivity } from '../audit/ActivityList';
import { eventNames } from '../audit/events';
import { formatTime } from '../shared/dates';
import type { Ticket } from './tickets';

/** Everything that happened to a ticket, the newest first. */
export function TicketHistory({ ticket }: { ticket: Ticket }) {
  const { data: events, error } = useQuery(eventsQuery(ticket.accountId));
  if (error) return <p>Couldn’t load the history. {error.message}</p>;
  if (!events) return <LoadingActivity count={3} />;

  const opened = ticket.messages[0];
  return (
    <ul className="activity">
      {events
        .filter(({ target }) => target.split(', ')[0] === ticket.id)
        .filter(({ event }) => event !== 'ticket.create')
        .map(({ time, actor, event, target }, index) => {
          const [, change] = target.split(', ');
          return (
            <li key={index}>
              <p>
                {eventNames[event]}
                {change && ` · ${change}`}
              </p>
              <span>
                {actor} · {formatTime(time)}
              </span>
            </li>
          );
        })}
      {/* The log only goes back a week, and most tickets are older. */}
      {opened && (
        <li>
          <p>Ticket opened</p>
          <span>
            {opened.author} · {opened.sentAt}
          </span>
        </li>
      )}
    </ul>
  );
}

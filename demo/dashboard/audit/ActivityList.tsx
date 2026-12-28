import { formatTime } from '../shared/dates';
import { eventNames, type AuditEvent } from './events';

/** Events in words, for people who don't need the whole audit log. */
export function ActivityList({ events }: { events: AuditEvent[] }) {
  return (
    <ul className="activity">
      {events.map(({ time, actor, event, target, result }, index) => (
        <li key={index}>
          <p>
            {eventNames[event]} · {target}
            {result !== 'Success' && (
              <span className="urgent"> · {result.toLowerCase()}</span>
            )}
          </p>
          <span>
            {actor} · {formatTime(time)}
          </span>
        </li>
      ))}
    </ul>
  );
}

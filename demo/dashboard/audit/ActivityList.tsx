import { formatTime } from '../shared/dates';
import { LoadingLine } from '../shared/loading';
import { eventNames, type AuditEvent } from './events';

/** Events in words, for people who don't need the whole audit log. */
export function ActivityList({ events }: { events: AuditEvent[] }) {
  return (
    <ul className="activity">
      {events.map(({ time, actor, event, target, reason, result }, index) => (
        <li key={index}>
          <p>
            {eventNames[event]} · {target}
            {result !== 'Success' && (
              <span className="urgent"> · {result.toLowerCase()}</span>
            )}
          </p>
          {reason && <p>{reason}</p>}
          <span>
            {actor} · {formatTime(time)}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function LoadingActivity({ count }: { count: number }) {
  return (
    <ul className="activity" aria-busy="true">
      {Array.from({ length: count }, (_, index) => (
        <li key={index}>
          <div>
            <LoadingLine width={200} />
          </div>
          <div>
            <LoadingLine width={140} secondary />
          </div>
        </li>
      ))}
    </ul>
  );
}

import type { ReactNode } from 'react';

/** Names and values of a record, in two columns. */
export function Facts(props: {
  items: { name: string; value: ReactNode; mono?: boolean }[];
}) {
  return (
    <dl className="facts">
      {props.items.map(({ name, value, mono }) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd className={mono ? 'mono' : undefined}>{value || '—'}</dd>
        </div>
      ))}
    </dl>
  );
}

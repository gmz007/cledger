import { useState } from 'react';
import { Skeleton, Switch } from 'cledger';

export function Record() {
  const [loading, setLoading] = useState(true);

  return (
    <>
      <Switch
        checked={loading}
        onChange={(event) => setLoading(event.target.checked)}
      >
        Loading
      </Switch>
      <dl className="record" aria-busy={loading}>
        <dt>Account</dt>
        <dd>{loading ? <Skeleton width={148} /> : 'Halliwell Freight'}</dd>
        <dt>Owner</dt>
        <dd>{loading ? <Skeleton width={76} /> : 'J. Okafor'}</dd>
        <dt>Plan</dt>
        <dd>{loading ? <Skeleton width={96} /> : 'Enterprise'}</dd>
      </dl>
    </>
  );
}

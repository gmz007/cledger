import { useState } from 'react';
import { DescriptionList, Skeleton, Switch } from 'cledger';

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
      <div aria-busy={loading}>
        <DescriptionList
          items={[
            {
              label: 'Account',
              value: loading ? <Skeleton width={104} /> : 'Halliwell Freight',
            },
            {
              label: 'Owner',
              value: loading ? <Skeleton width={56} /> : 'J. Okafor',
            },
            {
              label: 'Plan',
              value: loading ? <Skeleton width={64} /> : 'Enterprise',
            },
          ]}
        />
      </div>
    </>
  );
}

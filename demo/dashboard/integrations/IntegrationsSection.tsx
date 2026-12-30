import { useQueries } from '@tanstack/react-query';
import { Button, ErrorState, Panel, ProgressBar } from 'cledger';
import {
  apiKeysQuery,
  integrationsQuery,
  rateLimitQuery,
  webhooksQuery,
} from '../data/integrations';
import { formatDate } from '../shared/dates';
import { formatCount, formatMillions } from '../shared/format';
import { LoadingLine, stateOf } from '../shared/loading';
import { ApiKeysPanel } from './ApiKeysPanel';
import { IntegrationsPanel } from './IntegrationsPanel';
import { WebhooksPanel } from './WebhooksPanel';
import type { RateLimit } from './webhooks';

/** How other systems reach this workspace, and how it reaches them. */
export function IntegrationsSection() {
  const queries = useQueries({
    queries: [apiKeysQuery, integrationsQuery, webhooksQuery, rateLimitQuery],
  });
  const { failed } = stateOf(queries);
  const [apiKeys, integrations, webhooks, rateLimit] = queries;

  if (failed.length > 0) {
    return (
      <Panel>
        <ErrorState
          title="Couldn’t load API & integrations"
          description={failed[0]?.error?.message}
          actions={
            <Button
              variant="primary"
              onClick={() => failed.forEach((query) => void query.refetch())}
            >
              Try again
            </Button>
          }
        />
      </Panel>
    );
  }

  return (
    <>
      <ApiKeysPanel apiKeys={apiKeys.data ?? []} loading={apiKeys.isPending} />
      <IntegrationsPanel
        integrations={integrations.data ?? []}
        loading={integrations.isPending}
      />
      <WebhooksPanel
        webhooks={webhooks.data ?? []}
        loading={webhooks.isPending}
      />
      <RateLimitPanel rateLimit={rateLimit.data} />
    </>
  );
}

function RateLimitPanel({ rateLimit }: { rateLimit?: RateLimit }) {
  return (
    <Panel title="Rate limit" extra="All keys together">
      {rateLimit ? (
        <div className="rate-limit">
          <p>
            {formatMillions(rateLimit.requests)} of{' '}
            {formatMillions(rateLimit.limit)} requests this month
          </p>
          <ProgressBar
            label="Requests used"
            value={rateLimit.requests}
            max={rateLimit.limit}
          />
          <p>
            Starts again on {formatDate(rateLimit.resets)}. At most{' '}
            {formatCount(rateLimit.burst)} requests a second.
          </p>
        </div>
      ) : (
        <div className="rate-limit" aria-busy="true">
          <LoadingLine width={200} />
          <LoadingLine width={320} />
          <LoadingLine width={260} />
        </div>
      )}
    </Panel>
  );
}

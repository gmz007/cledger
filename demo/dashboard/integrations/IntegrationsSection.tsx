import { Button, ErrorState, Panel, ProgressBar, Skeleton } from 'cledger';
import {
  getApiKeys,
  getIntegrations,
  getWebhooks,
  getRateLimit,
} from '../api/integrations';
import { useLoad } from '../../shared/useLoad';
import { formatDate } from '../../shared/dates';
import { formatCount, formatMillions } from '../../shared/format';
import { LoadingLine } from '../../shared/loading';
import { ApiKeysPanel } from './ApiKeysPanel';
import { IntegrationsPanel } from './IntegrationsPanel';
import { WebhooksPanel } from './WebhooksPanel';
import type { RateLimit } from './webhooks';

const loadAll = () =>
  Promise.all([getApiKeys(), getIntegrations(), getWebhooks(), getRateLimit()]);

/** How other systems reach this workspace, and how it reaches them. */
export function IntegrationsSection() {
  const { data, error, retry } = useLoad(loadAll);
  if (error) {
    return (
      <Panel>
        <ErrorState
          title="Couldn’t load API & integrations"
          description={error.message}
          actions={
            <Button variant="primary" onClick={retry}>
              Try again
            </Button>
          }
        />
      </Panel>
    );
  }

  return <IntegrationsPanels data={data} />;
}

/** Shows placeholders until there is data. */
export function IntegrationsPanels(props: {
  data?: Awaited<ReturnType<typeof loadAll>>;
}) {
  const { data } = props;
  const [apiKeys = [], integrations = [], webhooks = [], rateLimit] =
    data ?? [];
  return (
    <>
      <ApiKeysPanel apiKeys={apiKeys} loading={!data} />
      <IntegrationsPanel integrations={integrations} loading={!data} />
      <WebhooksPanel webhooks={webhooks} loading={!data} />
      <RateLimitPanel rateLimit={rateLimit} />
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
          <Skeleton width={320} height={16} />
          <LoadingLine width={260} />
        </div>
      )}
    </Panel>
  );
}

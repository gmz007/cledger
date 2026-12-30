import type { UseQueryResult } from '@tanstack/react-query';
import {
  Button,
  ErrorState,
  PageHeader,
  Panel,
  Skeleton,
  StatTiles,
  type StatTile,
} from 'cledger';
import { hrefOf } from '../screens';

/** Whether a screen that needs several queries can be shown. */
export const stateOf = (queries: readonly UseQueryResult[]) => ({
  isLoading: queries.some(({ isPending }) => isPending),
  /** Those with nothing to show. One that fails later keeps what it had. */
  failed: queries.filter(({ isLoadingError }) => isLoadingError),
});

/** What a screen shows in place of its content when that didn't load. */
export function LoadFailed(props: {
  title: string;
  failed: readonly UseQueryResult[];
}) {
  const { title, failed } = props;
  return (
    <>
      <PageHeader title={title} />
      <Panel>
        <ErrorState
          title={`Couldn’t load ${title}`}
          description={
            <>
              {failed[0]?.error?.message} You can choose how loading goes in{' '}
              <a href={hrefOf('about')}>About Meridian</a>.
            </>
          }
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
    </>
  );
}

/** Headline numbers, with bars in their place while they load. */
export function LoadingTiles(props: { isLoading: boolean; items: StatTile[] }) {
  const { isLoading, items } = props;
  return (
    <div aria-busy={isLoading}>
      <StatTiles
        items={
          isLoading
            ? items.map(({ label, detail }) => ({
                label,
                value: <LoadingLine width={72} />,
                detail: detail && <LoadingLine width={104} secondary />,
              }))
            : items
        }
      />
    </div>
  );
}

/** A bar that is as tall as a line of the text it stands for. */
export function LoadingLine(props: { width: number; secondary?: boolean }) {
  return (
    <span className="loading-line">
      <Skeleton {...props} />
    </span>
  );
}

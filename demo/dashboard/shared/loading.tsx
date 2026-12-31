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

/** What a screen shows in place of its content when that didn't load. */
export function LoadFailed(props: {
  title: string;
  error: Error;
  onRetry: () => void;
}) {
  const { title, error, onRetry } = props;
  return (
    <>
      <PageHeader title={title} />
      <Panel>
        <ErrorState
          title={`Couldn’t load ${title}`}
          description={
            <>
              {error.message} You can choose how loading goes in{' '}
              <a href={hrefOf('about')}>About Meridian</a>.
            </>
          }
          actions={
            <Button variant="primary" onClick={onRetry}>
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

/** A bar that is as tall as a field, with or without a line of help. */
export function LoadingField({ help }: { help?: boolean }) {
  return (
    <Skeleton
      height={
        help
          ? 'calc(var(--cl-control-height) + 2 * var(--cl-space-6) + 29px)'
          : 'calc(var(--cl-control-height) + var(--cl-space-6) + 14px)'
      }
    />
  );
}

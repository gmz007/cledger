import { Button, ErrorState, PageHeader, Panel } from 'cledger';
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

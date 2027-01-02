import { Skeleton, StatTiles, type StatTile } from 'cledger';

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

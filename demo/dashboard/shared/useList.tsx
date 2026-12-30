import { useEffect, useRef, useState } from 'react';
import { Button, ErrorState } from 'cledger';
import { useLoad } from '../../shared/useLoad';
import { usePath } from '../../shared/usePath';
import type { ListRequest, Page } from '../api/lists';

type Search<Row, Filters> = (
  request: ListRequest<Filters>,
) => Promise<Page<Row>>;

/** How long typing has to pause before a search starts, in milliseconds. */
const typingPause = 300;

/**
 * Loads a long list one page at a time, as its filters and order ask. It keeps
 * them in the history of the browser, so that Back leads to the same rows.
 */
export function useList<Row, Filters extends { query: string }>(
  /** Tells it from the other lists in the history. */
  name: string,
  search: Search<Row, Filters>,
  firstFilters: Filters,
  pageSize = 10,
) {
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [request, setRequest] = useState<ListRequest<Filters>>(
    () =>
      window.history.state?.[name] ?? {
        filters: firstFilters,
        sort: null,
        page: 1,
        pageSize,
      },
  );
  // What the fields show. While someone types, the request is still behind.
  const [filters, setFilters] = useState(request.filters);

  // Again for every address, as a record can open over its list.
  const path = usePath();
  useEffect(() => {
    window.history.replaceState(
      { ...window.history.state, [name]: request },
      '',
    );
  }, [name, request, path]);

  const { latestData, error, isLoading, retry } = useLoad(
    () => search(request),
    [request],
  );
  const change = (part: Partial<ListRequest<Filters>>) =>
    setRequest((last) => ({ ...last, ...part }));

  /** Changes some of the filters, and goes back to page 1. */
  function filterBy(part: Partial<Filters>, delay = 0) {
    const next = { ...filters, ...part };
    setFilters(next);
    clearTimeout(typing.current);
    const load = () => change({ filters: next, page: 1 });
    if (delay > 0) typing.current = setTimeout(load, delay);
    else load();
  }

  return {
    filters,
    /** The filters of the rows that are shown or loading. */
    appliedFilters: request.filters,
    filterBy: (part: Partial<Filters>) => filterBy(part),
    /** Filters by a text, once typing pauses. */
    searchFor: (query: string) =>
      filterBy({ query } as Partial<Filters>, typingPause),
    rows: latestData?.rows ?? [],
    /** How many rows match the filters. Undefined until that is known. */
    total: latestData?.total,
    /** The rows of all pages, to export them. */
    loadAll: async () => {
      const all = await search({ ...request, page: 1, pageSize: Infinity });
      return all.rows;
    },
    error,
    retry,
    /** What Table needs to show the page and to ask for another. */
    tableProps: {
      data: latestData?.rows ?? [],
      total: latestData?.total,
      loading: isLoading,
      pageSize,
      page: request.page,
      onPageChange: (page: number) => change({ page }),
      sort: request.sort,
      onSortChange: (sort: ListRequest<Filters>['sort']) => change({ sort }),
    },
  };
}

/**
 * Loads the selected rows, as they can be on any page. Leaves out those that
 * no longer match the filters, so that an action can't reach a hidden row.
 */
export function useSelectedRows<Row extends { id: string }, Filters>(
  search: Search<Row, Filters>,
  filters: Filters,
) {
  const [ids, setIds] = useState<string[]>([]);
  const {
    data: rows,
    error,
    retry,
  } = useLoad(async () => {
    if (ids.length === 0) return [];
    const request = { filters, ids, sort: null, page: 1, pageSize: Infinity };
    return (await search(request)).rows;
  }, [filters, ids]);

  return {
    rows: rows ?? [],
    isLoading: rows === undefined,
    error,
    retry,
    tableProps: {
      selectedKeys: rows?.map(({ id }) => id) ?? ids,
      onSelectionChange: setIds,
    },
  };
}

/** Shown in place of the rows when a page of a list didn't load. */
export function ListFailed(props: { error: Error; onRetry: () => void }) {
  return (
    <ErrorState
      title="Couldn’t load this page"
      description={props.error.message}
      actions={<Button onClick={props.onRetry}>Try again</Button>}
    />
  );
}

/** Shown in place of the actions when the selected rows didn't load. */
export function SelectionFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <Button variant="text" onClick={onRetry}>
      Couldn’t load the selection. Try again
    </Button>
  );
}

import { useState } from 'react';
import { Button, ErrorState } from 'cledger';
import { useLoad } from '../../shared/useLoad';
import type { ListRequest, Page } from '../api/lists';

type Search<Row, Filters> = (
  request: ListRequest<Filters>,
) => Promise<Page<Row>>;

/** Loads a long list one page at a time, as its filters and order ask. */
export function useList<Row, Filters extends object>(
  search: Search<Row, Filters>,
  firstFilters: Filters,
  pageSize = 10,
) {
  const [request, setRequest] = useState<ListRequest<Filters>>({
    filters: firstFilters,
    sort: null,
    page: 1,
    pageSize,
  });
  const { latestData, error, isLoading, retry } = useLoad(
    () => search(request),
    [request],
  );
  const change = (part: Partial<ListRequest<Filters>>) =>
    setRequest((last) => ({ ...last, ...part }));

  return {
    filters: request.filters,
    /** Changes some of the filters, and goes back to page 1. */
    filterBy: (filters: Partial<Filters>) =>
      setRequest((last) => ({
        ...last,
        filters: { ...last.filters, ...filters },
        page: 1,
      })),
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
  const { data: rows } = useLoad(async () => {
    if (ids.length === 0) return [];
    const request = { filters, ids, sort: null, page: 1, pageSize: Infinity };
    return (await search(request)).rows;
  }, [filters, ids]);

  return {
    rows: rows ?? [],
    isLoading: rows === undefined,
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

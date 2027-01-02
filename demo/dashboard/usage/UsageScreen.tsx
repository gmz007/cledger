import {
  Button,
  EmptyState,
  Input,
  PageHeader,
  Panel,
  ProgressBar,
  Select,
  Table,
  type TableColumn,
} from 'cledger';
import {
  getDailyCalls,
  getUsageSummary,
  searchUsage,
  type UsageSummary,
} from '../api/usage';
import { useLoad } from '../../shared/useLoad';
import { planOptions, type Account } from '../accounts/accounts';
import { hrefOf } from '../screens';
import { ColumnChartPanel } from '../shared/ColumnChartPanel';
import { formatDate } from '../../shared/dates';
import { ExportButton, type ExportColumn } from '../shared/ExportButton';
import { LoadFailed } from '../shared/LoadFailed';
import { LoadingTiles } from '../../shared/loading';
import {
  countOf,
  formatMillions,
  formatMoney,
  formatStorage,
} from '../../shared/format';
import { ListFailed, useList } from '../../shared/useList';
import { canOpen, type Member } from '../users/members';
import { callQuota, overage } from './usage';

const noFilters = { query: '', plan: 'all' };

/** Until it is loaded. */
const noSummary: UsageSummary = {
  accounts: 0,
  calls: 0,
  callsIncluded: 0,
  storage: 0,
  storageIncluded: 0,
  nearQuota: 0,
  overQuota: 0,
  overage: 0,
};

const exportColumns: ExportColumn<Account>[] = [
  { title: 'ID', valueOf: ({ id }) => id },
  { title: 'Account', valueOf: ({ name }) => name },
  { title: 'Plan', valueOf: ({ plan }) => plan },
  { title: 'API calls', valueOf: ({ apiCalls }) => apiCalls },
  { title: 'API calls included', valueOf: callQuota },
  { title: 'Overage (USD)', valueOf: overage },
  { title: 'Storage (GB)', valueOf: ({ storage }) => storage },
];

export function UsageScreen({ user }: { user: Member }) {
  const { data, isLoading, error, retry } = useLoad(() =>
    Promise.all([getUsageSummary(), getDailyCalls()]),
  );
  const [summary = noSummary, days = []] = data ?? [];
  const list = useList('usage', searchUsage, noFilters);

  const columns: TableColumn<Account>[] = [
    {
      key: 'name',
      title: 'Account',
      width: '22%',
      href: ({ id }) =>
        canOpen(user, 'accounts') ? hrefOf('accounts', id) : undefined,
      sortable: true,
    },
    { key: 'plan', title: 'Plan', width: 116 },
    {
      key: 'apiCalls',
      title: 'API calls',
      mono: true,
      width: 116,
      render: ({ apiCalls }) => formatMillions(apiCalls),
      sortable: true,
    },
    {
      key: 'quota',
      title: 'Quota used',
      render: (account) => (
        <ProgressBar
          label={`Quota used by ${account.name}`}
          value={account.apiCalls}
          max={callQuota(account)}
        />
      ),
      sortable: true,
    },
    {
      key: 'overage',
      title: 'Overage',
      mono: true,
      width: 108,
      render: (account) =>
        overage(account) > 0 ? formatMoney(overage(account)) : null,
      sortable: true,
    },
    {
      key: 'storage',
      title: 'Storage',
      mono: true,
      width: 108,
      render: (account) => formatStorage(account.storage),
      sortable: true,
    },
  ];

  if (error)
    return (
      <LoadFailed
        title="Usage"
        error={error}
        onRetry={() => {
          retry();
          list.retry();
        }}
      />
    );

  return (
    <>
      <PageHeader
        title="Usage"
        description={
          isLoading
            ? 'Loading…'
            : `August 2026 · ${countOf(summary.accounts, 'account')} · quotas depend on the plan and seats`
        }
        actions={
          <ExportButton
            name="usage"
            noun="account"
            list={list}
            columns={exportColumns}
          />
        }
      />
      <LoadingTiles
        isLoading={isLoading}
        items={[
          {
            label: 'API calls',
            value: formatMillions(summary.calls),
            detail: `of ${formatMillions(summary.callsIncluded)} included`,
          },
          {
            label: 'Storage',
            value: formatStorage(summary.storage),
            detail: `of ${formatStorage(summary.storageIncluded)} included`,
          },
          {
            label: 'Close to quota',
            value: summary.nearQuota,
            detail: '90% or more used',
          },
          {
            label: 'Over quota',
            value: summary.overQuota,
            detail: `${formatMoney(summary.overage)} to invoice`,
            trend: summary.overQuota > 0 ? 'bad' : undefined,
          },
        ]}
      />
      <ColumnChartPanel
        isLoading={isLoading}
        title="API calls per day"
        note="31 Aug isn’t over yet"
        columnTitle="Day"
        format={formatMillions}
        columns={days.map(({ date, calls }, index) => {
          // Without the year.
          const day = formatDate(date).slice(0, 6);
          return {
            label: day,
            // One for each week, as there is no room for all.
            axisLabel: index % 7 === 2 ? day : undefined,
            value: calls,
            highlighted: index === days.length - 1,
          };
        })}
      />
      <Panel title="Usage by account" flush>
        <div className="filters">
          <Input
            type="search"
            aria-label="Search accounts"
            placeholder="Search accounts…"
            value={list.filters.query}
            onChange={(event) => list.searchFor(event.target.value)}
          />
          <Select
            aria-label="Plan"
            options={[{ value: 'all', label: 'All plans' }, ...planOptions]}
            value={list.filters.plan}
            onChange={(plan) => list.filterBy({ plan })}
          />
        </div>
        <Table
          label="Usage by account"
          density="compact"
          columns={columns}
          {...list.tableProps}
          rowKey={({ id }) => id}
          empty={
            list.error ? (
              <ListFailed error={list.error} onRetry={list.retry} />
            ) : (
              <EmptyState
                kind="no-results"
                title="No accounts match these filters"
                description="Try a different search term or plan."
                actions={
                  <Button onClick={() => list.filterBy(noFilters)}>
                    Clear all filters
                  </Button>
                }
              />
            )
          }
        />
      </Panel>
    </>
  );
}

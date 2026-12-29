import { useState } from 'react';
import {
  Button,
  EmptyState,
  Input,
  PageHeader,
  Panel,
  ProgressBar,
  Select,
  StatTiles,
  Table,
  type TableColumn,
} from 'cledger';
import { planOptions, type Account } from '../accounts/accounts';
import { hrefOf } from '../screens';
import { ColumnChartPanel } from '../shared/ColumnChartPanel';
import {
  countOf,
  formatMillions,
  formatMoney,
  formatStorage,
} from '../shared/format';
import { canOpen } from '../users/members';
import type { Workspace } from '../workspace';
import {
  callQuota,
  callsByDay,
  overage,
  quotaUsed,
  storageQuota,
  totalCalls,
} from './usage';

const noFilters = { query: '', plan: 'all' };

export function UsageScreen({ workspace }: { workspace: Workspace }) {
  const { accounts, user } = workspace;
  const [filters, setFilters] = useState(noFilters);
  const [page, setPage] = useState(1);

  const storage = sum(accounts, (account) => account.storage);
  const overQuota = accounts.filter((account) => quotaUsed(account) > 1);
  const nearQuota = accounts.filter(
    (account) => quotaUsed(account) >= 0.9 && quotaUsed(account) <= 1,
  );
  const days = callsByDay(accounts);

  const shown = accounts
    .filter((account) => matches(account, filters))
    .sort((a, b) => quotaUsed(b) - quotaUsed(a));

  function filterBy(change: Partial<typeof noFilters>) {
    setFilters({ ...filters, ...change });
    setPage(1);
  }

  const columns: TableColumn<Account>[] = [
    {
      key: 'name',
      title: 'Account',
      width: '22%',
      href: ({ id }) =>
        canOpen(user, 'accounts') ? hrefOf('accounts', id) : undefined,
      compare: (a, b) => a.name.localeCompare(b.name),
    },
    { key: 'plan', title: 'Plan', width: 116 },
    {
      key: 'apiCalls',
      title: 'API calls',
      mono: true,
      width: 116,
      render: ({ apiCalls }) => formatMillions(apiCalls),
      compare: (a, b) => a.apiCalls - b.apiCalls,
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
      compare: (a, b) => quotaUsed(a) - quotaUsed(b),
    },
    {
      key: 'overage',
      title: 'Overage',
      mono: true,
      width: 108,
      render: (account) =>
        overage(account) > 0 ? formatMoney(overage(account)) : null,
      compare: (a, b) => overage(a) - overage(b),
    },
    {
      key: 'storage',
      title: 'Storage',
      mono: true,
      width: 108,
      render: (account) => formatStorage(account.storage),
      compare: (a, b) => a.storage - b.storage,
    },
  ];

  return (
    <>
      <PageHeader
        title="Usage"
        description={`August 2026 · ${countOf(accounts.length, 'account')} · quotas depend on the plan and seats`}
      />
      <StatTiles
        items={[
          {
            label: 'API calls',
            value: formatMillions(totalCalls(accounts)),
            detail: `of ${formatMillions(sum(accounts, callQuota))} included`,
          },
          {
            label: 'Storage',
            value: formatStorage(storage),
            detail: `of ${formatStorage(sum(accounts, storageQuota))} included`,
          },
          {
            label: 'Close to quota',
            value: nearQuota.length,
            detail: '90% or more used',
          },
          {
            label: 'Over quota',
            value: overQuota.length,
            detail: `${formatMoney(sum(accounts, overage))} to invoice`,
            trend: overQuota.length > 0 ? 'bad' : undefined,
          },
        ]}
      />
      <ColumnChartPanel
        title="API calls per day"
        note="31 Aug isn’t over yet"
        columnTitle="Day"
        format={formatMillions}
        columns={days.map((calls, index) => {
          const day = `${String(index + 1).padStart(2, '0')} Aug`;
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
            value={filters.query}
            onChange={(event) => filterBy({ query: event.target.value })}
          />
          <Select
            aria-label="Plan"
            options={[{ value: 'all', label: 'All plans' }, ...planOptions]}
            value={filters.plan}
            onChange={(plan) => filterBy({ plan })}
          />
        </div>
        <Table
          label="Usage by account"
          density="compact"
          columns={columns}
          data={shown}
          rowKey={({ id }) => id}
          pageSize={10}
          page={page}
          onPageChange={setPage}
          empty={
            <EmptyState
              kind="no-results"
              title="No accounts match these filters"
              description="Try a different search term or plan."
              actions={
                <Button onClick={() => filterBy(noFilters)}>
                  Clear all filters
                </Button>
              }
            />
          }
        />
      </Panel>
    </>
  );
}

function matches({ name, plan }: Account, filters: typeof noFilters) {
  const query = filters.query.trim().toLowerCase();
  return (
    name.toLowerCase().includes(query) &&
    (filters.plan === 'all' || filters.plan === plan)
  );
}

const sum = (accounts: Account[], valueOf: (account: Account) => number) =>
  accounts.reduce((total, account) => total + valueOf(account), 0);

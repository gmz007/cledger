import { useQueries } from '@tanstack/react-query';
import { useState } from 'react';
import {
  Badge,
  Button,
  DropdownMenu,
  EmptyState,
  Input,
  PageHeader,
  Panel,
  Select,
  Table,
  type TableColumn,
} from 'cledger';
import { accountsQuery } from '../data/accounts';
import { membersQuery } from '../data/members';
import { hrefOf } from '../screens';
import { formatDate } from '../shared/dates';
import { ExportButton, type ExportColumn } from '../shared/ExportButton';
import { countOf, formatCount, formatShortMoney } from '../shared/format';
import { LoadFailed, LoadingTiles, stateOf } from '../shared/loading';
import { toOptions } from '../shared/toOptions';
import { namesOfMembersWith, shortName, type Member } from '../users/members';
import { SavedViews } from '../views/SavedViews';
import {
  isPaying,
  statusColors,
  totalSeats,
  yearlyRevenue,
  type Account,
  type AccountStatus,
} from './accounts';
import { AddAccountModal } from './AddAccountModal';
import { ChangePlanModal } from './ChangePlanModal';
import { DeleteAccountDialog } from './DeleteAccountDialog';
import { regionOf, regions } from './regions';
import { useAccountChange } from './useAccountChange';

const statuses = Object.keys(statusColors) as AccountStatus[];

const statusOptions = [
  { value: 'all', label: 'All statuses' },
  ...statuses.map((status) => ({ value: status, label: status })),
];

const noFilters = { query: '', status: 'all', owner: 'all', region: 'all' };

const exportColumns: ExportColumn<Account>[] = [
  { title: 'ID', valueOf: ({ id }) => id },
  { title: 'Account', valueOf: ({ name }) => name },
  { title: 'Location', valueOf: ({ location }) => location },
  { title: 'Owner', valueOf: ({ owner }) => owner },
  { title: 'Plan', valueOf: ({ plan }) => plan },
  { title: 'Seats', valueOf: ({ seats }) => seats },
  { title: 'Yearly revenue (USD)', valueOf: yearlyRevenue },
  { title: 'Renews', valueOf: ({ renews }) => renews },
  { title: 'Status', valueOf: ({ status }) => status },
];

type OpenDialog =
  | { kind: 'add' }
  | { kind: 'plan'; accounts: Account[] }
  | { kind: 'delete'; account: Account };

export function AccountsScreen({ user }: { user: Member }) {
  const queries = useQueries({ queries: [accountsQuery, membersQuery] });
  const { isLoading, failed } = stateOf(queries);
  const [{ data: accounts = [] }, { data: members = [] }] = queries;
  const change = useAccountChange();
  const running = change.isPending ? change.variables : null;
  const people = namesOfMembersWith('accounts', members);
  // Someone who left may still have accounts.
  const owners = [
    ...new Set([...people, ...accounts.map(({ owner }) => owner)]),
  ];
  const [filters, setFilters] = useState(noFilters);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);

  const shown = accounts.filter((account) => matches(account, filters));
  // Only rows that match, so that an action can't reach one that is hidden.
  const selected = shown.filter(({ id }) => selectedIds.includes(id));
  const closeDialog = () => setDialog(null);

  function filterBy(change: Partial<typeof noFilters>) {
    setFilters({ ...filters, ...change });
    setPage(1);
  }

  const columns: TableColumn<Account>[] = [
    {
      key: 'name',
      title: 'Account',
      width: '19%',
      href: ({ id }) => hrefOf('accounts', id),
      detail: (account) => account.id,
      compare: (a, b) => a.name.localeCompare(b.name),
    },
    {
      key: 'owner',
      title: 'Owner',
      compare: (a, b) => a.owner.localeCompare(b.owner),
    },
    { key: 'plan', title: 'Plan' },
    {
      key: 'seats',
      title: 'Seats',
      width: 100,
      mono: true,
      render: (account) => formatCount(account.seats),
      compare: (a, b) => a.seats - b.seats,
    },
    {
      key: 'revenue',
      title: 'Yearly',
      width: 92,
      mono: true,
      render: (account) => formatShortMoney(yearlyRevenue(account)),
      compare: (a, b) => yearlyRevenue(a) - yearlyRevenue(b),
    },
    {
      key: 'renews',
      title: 'Renews',
      width: 132,
      mono: true,
      render: (account) => formatDate(account.renews),
      compare: (a, b) => a.renews.localeCompare(b.renews),
    },
    {
      key: 'status',
      title: 'Status',
      width: 136,
      render: ({ status }) => (
        <Badge status={statusColors[status]}>{status}</Badge>
      ),
    },
    {
      key: 'actions',
      title: 'Actions',
      hideTitle: true,
      width: 60,
      render: (account) => (
        <DropdownMenu
          align="end"
          trigger={
            <Button
              variant="text"
              aria-label={`Actions for ${account.name}`}
              loading={running?.accountIds.includes(account.id)}
            >
              ⋯
            </Button>
          }
          items={[
            {
              label: 'Change plan',
              onClick: () => setDialog({ kind: 'plan', accounts: [account] }),
            },
            account.status === 'Suspended'
              ? {
                  label: 'Reactivate',
                  onClick: () =>
                    change.mutate({
                      type: 'reactivate',
                      accountIds: [account.id],
                    }),
                }
              : {
                  label: 'Suspend',
                  onClick: () =>
                    change.mutate({
                      type: 'suspend',
                      accountIds: [account.id],
                    }),
                },
            { type: 'divider' },
            {
              label: 'Delete account',
              destructive: true,
              onClick: () => setDialog({ kind: 'delete', account }),
            },
          ]}
        />
      ),
    },
  ];

  if (failed.length > 0) return <LoadFailed title="Accounts" failed={failed} />;

  return (
    <>
      <PageHeader
        title="Accounts"
        description={
          isLoading
            ? 'Loading…'
            : `${countOf(accounts.length, 'account')} · ${countOf(totalSeats(accounts), 'seat')}`
        }
        actions={
          <>
            <ExportButton
              name="accounts"
              noun="account"
              rows={shown}
              columns={exportColumns}
            />
            <Button
              variant="primary"
              disabled={isLoading}
              onClick={() => setDialog({ kind: 'add' })}
            >
              Add account
            </Button>
          </>
        }
      />
      <LoadingTiles
        isLoading={isLoading}
        items={statuses.map((status) => ({
          label: status,
          value: accounts.filter((account) => account.status === status).length,
        }))}
      />
      <Panel flush>
        <div className="filters">
          <Input
            type="search"
            aria-label="Search accounts"
            placeholder="Search name, place or ID…"
            value={filters.query}
            onChange={(event) => filterBy({ query: event.target.value })}
          />
          <Select
            aria-label="Status"
            options={statusOptions}
            value={filters.status}
            onChange={(status) => filterBy({ status })}
          />
          <Select
            aria-label="Owner"
            options={[
              { value: 'all', label: 'All owners' },
              ...toOptions(owners),
            ]}
            value={filters.owner}
            onChange={(owner) => filterBy({ owner })}
          />
          <Select
            aria-label="Region"
            options={[
              { value: 'all', label: 'All regions' },
              ...toOptions(regions),
            ]}
            value={filters.region}
            onChange={(region) => filterBy({ region })}
          />
          <SavedViews list="accounts" filters={filters} onApply={filterBy} />
        </div>
        <Table
          label="Accounts"
          columns={columns}
          data={shown}
          loading={isLoading}
          rowKey={(account) => account.id}
          pageSize={10}
          page={page}
          onPageChange={setPage}
          selectedKeys={selected.map(({ id }) => id)}
          onSelectionChange={setSelectedIds}
          selectionActions={
            <>
              <DropdownMenu
                trigger={
                  <Button variant="text" loading={running?.type === 'reassign'}>
                    Reassign owner&ensp;▾
                  </Button>
                }
                items={people.map((owner) => ({
                  label: owner,
                  onClick: () =>
                    change.mutate({
                      type: 'reassign',
                      owner,
                      accountIds: selected.map(({ id }) => id),
                    }),
                }))}
              />
              <Button
                variant="text"
                onClick={() => setDialog({ kind: 'plan', accounts: selected })}
              >
                Change plan
              </Button>
              <Button
                variant="text"
                disabled={!selected.some(isPaying)}
                onClick={() =>
                  change.mutate({
                    type: 'suspend',
                    accountIds: selected.filter(isPaying).map(({ id }) => id),
                  })
                }
              >
                Suspend
              </Button>
            </>
          }
          empty={
            accounts.length === 0 ? (
              <EmptyState
                title="No accounts yet"
                description="Accounts you add appear here."
              />
            ) : (
              <EmptyState
                kind="no-results"
                title="No accounts match these filters"
                description="Try a different search term, status, owner or region."
                actions={
                  <Button onClick={() => filterBy(noFilters)}>
                    Clear all filters
                  </Button>
                }
              />
            )
          }
        />
      </Panel>

      {dialog?.kind === 'add' && (
        <AddAccountModal
          owners={people}
          defaultOwner={shortName(user)}
          onClose={closeDialog}
          onAdded={() => {
            // Shows the new account, which is first in the list.
            filterBy(noFilters);
            closeDialog();
          }}
        />
      )}
      {dialog?.kind === 'plan' && (
        <ChangePlanModal accounts={dialog.accounts} onClose={closeDialog} />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteAccountDialog account={dialog.account} onClose={closeDialog} />
      )}
    </>
  );
}

function matches(account: Account, filters: typeof noFilters) {
  const { id, name, location, owner, plan, status } = account;
  const query = filters.query.trim().toLowerCase();
  return (
    [id, name, location, owner, plan, status].some((value) =>
      value.toLowerCase().includes(query),
    ) &&
    (filters.status === 'all' || filters.status === status) &&
    (filters.owner === 'all' || filters.owner === owner) &&
    (filters.region === 'all' || filters.region === regionOf(account))
  );
}

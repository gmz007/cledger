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
import {
  getAccountSummary,
  searchAccounts,
  type AccountSummary,
} from '../api/accounts';
import { getMembers } from '../api/members';
import { useLoad } from '../../shared/useLoad';
import { hrefOf } from '../screens';
import { formatDate } from '../../shared/dates';
import { ExportButton, type ExportColumn } from '../shared/ExportButton';
import { countOf, formatCount, formatShortMoney } from '../../shared/format';
import { LoadFailed } from '../shared/LoadFailed';
import { LoadingTiles } from '../../shared/loading';
import { toOptions } from '../../shared/toOptions';
import {
  ListFailed,
  SelectionFailed,
  useList,
  useSelectedRows,
} from '../../shared/useList';
import { namesOfMembersWith, shortName, type Member } from '../users/members';
import { SavedViews } from '../views/SavedViews';
import {
  isPaying,
  statusColors,
  yearlyRevenue,
  type Account,
  type AccountStatus,
} from './accounts';
import { AddAccountModal } from './AddAccountModal';
import { ChangePlanModal } from './ChangePlanModal';
import { DeleteAccountDialog } from './DeleteAccountDialog';
import { regions } from './regions';
import { useAccountChange } from './useAccountChange';

const statuses = Object.keys(statusColors) as AccountStatus[];

const statusOptions = [
  { value: 'all', label: 'All statuses' },
  ...statuses.map((status) => ({ value: status, label: status })),
];

const noFilters = { query: '', status: 'all', owner: 'all', region: 'all' };

/** Until it is loaded. */
const noSummary: AccountSummary = {
  accounts: 0,
  seats: 0,
  byStatus: {},
  owners: [],
};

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
  const { data, isLoading, error, retry } = useLoad(() =>
    Promise.all([getAccountSummary(), getMembers()]),
  );
  const [summary = noSummary, members = []] = data ?? [];
  const list = useList('accounts', searchAccounts, noFilters);
  const selection = useSelectedRows(searchAccounts, list.appliedFilters);
  const selected = selection.rows;
  const change = useAccountChange();
  const running = change.input;
  const people = namesOfMembersWith('accounts', members);
  // Someone who left may still have accounts.
  const owners = [...new Set([...people, ...summary.owners])];
  const [dialog, setDialog] = useState<OpenDialog | null>(null);

  const closeDialog = () => setDialog(null);

  const columns: TableColumn<Account>[] = [
    {
      key: 'name',
      title: 'Account',
      width: '19%',
      href: ({ id }) => hrefOf('accounts', id),
      detail: (account) => account.id,
      sortable: true,
    },
    {
      key: 'owner',
      title: 'Owner',
      sortable: true,
    },
    { key: 'plan', title: 'Plan' },
    {
      key: 'seats',
      title: 'Seats',
      width: 100,
      mono: true,
      render: (account) => formatCount(account.seats),
      sortable: true,
    },
    {
      key: 'revenue',
      title: 'Yearly',
      width: 92,
      mono: true,
      render: (account) => formatShortMoney(yearlyRevenue(account)),
      sortable: true,
    },
    {
      key: 'renews',
      title: 'Renews',
      width: 132,
      mono: true,
      render: (account) => formatDate(account.renews),
      sortable: true,
    },
    {
      key: 'status',
      title: 'Status',
      width: 148,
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
                    change.run({
                      type: 'reactivate',
                      accountIds: [account.id],
                    }),
                }
              : {
                  label: 'Suspend',
                  onClick: () =>
                    change.run({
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

  if (error)
    return (
      <LoadFailed
        title="Accounts"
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
        title="Accounts"
        description={
          isLoading
            ? 'Loading…'
            : `${countOf(summary.accounts, 'account')} · ${countOf(summary.seats, 'seat')}`
        }
        actions={
          <>
            <ExportButton
              name="accounts"
              noun="account"
              list={list}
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
          value: summary.byStatus[status] ?? 0,
        }))}
      />
      <Panel flush>
        <div className="filters">
          <Input
            type="search"
            aria-label="Search accounts"
            placeholder="Search name, place or ID…"
            value={list.filters.query}
            onChange={(event) => list.searchFor(event.target.value)}
          />
          <Select
            aria-label="Status"
            options={statusOptions}
            value={list.filters.status}
            onChange={(status) => list.filterBy({ status })}
          />
          <Select
            aria-label="Owner"
            options={[
              { value: 'all', label: 'All owners' },
              ...toOptions(owners),
            ]}
            value={list.filters.owner}
            onChange={(owner) => list.filterBy({ owner })}
          />
          <Select
            aria-label="Region"
            options={[
              { value: 'all', label: 'All regions' },
              ...toOptions(regions),
            ]}
            value={list.filters.region}
            onChange={(region) => list.filterBy({ region })}
          />
          <SavedViews
            list="accounts"
            filters={list.filters}
            onApply={list.filterBy}
          />
        </div>
        <Table
          label="Accounts"
          columns={columns}
          {...list.tableProps}
          rowKey={(account) => account.id}
          {...selection.tableProps}
          selectionActions={
            selection.error ? (
              <SelectionFailed onRetry={selection.retry} />
            ) : (
              <>
                <DropdownMenu
                  trigger={
                    <Button
                      variant="text"
                      disabled={selection.isLoading}
                      loading={running?.type === 'reassign'}
                    >
                      Reassign owner&ensp;▾
                    </Button>
                  }
                  items={people.map((owner) => ({
                    label: owner,
                    onClick: () =>
                      change.run({
                        type: 'reassign',
                        owner,
                        accountIds: selected.map(({ id }) => id),
                      }),
                  }))}
                />
                <Button
                  variant="text"
                  disabled={selection.isLoading}
                  onClick={() =>
                    setDialog({ kind: 'plan', accounts: selected })
                  }
                >
                  Change plan
                </Button>
                <Button
                  variant="text"
                  disabled={!selected.some(isPaying)}
                  onClick={() =>
                    change.run({
                      type: 'suspend',
                      accountIds: selected.filter(isPaying).map(({ id }) => id),
                    })
                  }
                >
                  Suspend
                </Button>
              </>
            )
          }
          empty={
            list.error ? (
              <ListFailed error={list.error} onRetry={list.retry} />
            ) : summary.accounts === 0 ? (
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
                  <Button onClick={() => list.filterBy(noFilters)}>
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
            list.filterBy(noFilters);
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

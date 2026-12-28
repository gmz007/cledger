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
  StatTiles,
  Table,
  useToast,
  type TableColumn,
} from 'cledger';
import { hrefOf } from '../screens';
import { formatDate } from '../shared/dates';
import { countOf, formatCount, formatShortMoney } from '../shared/format';
import { toOptions } from '../shared/toOptions';
import { namesOfMembersWith, shortName } from '../users/members';
import type { Workspace } from '../workspace';
import {
  isPaying,
  nextAccountId,
  statusColors,
  totalSeats,
  yearlyRevenue,
  type Account,
  type AccountStatus,
} from './accounts';
import { AddAccountModal } from './AddAccountModal';
import { ChangePlanModal } from './ChangePlanModal';
import { DeleteAccountDialog } from './DeleteAccountDialog';
import { useAccountActions } from './useAccountActions';

const statuses = Object.keys(statusColors) as AccountStatus[];

const statusOptions = [
  { value: 'all', label: 'All statuses' },
  ...statuses.map((status) => ({ value: status, label: status })),
];

const noFilters = { query: '', status: 'all', owner: 'all' };

type OpenDialog =
  | { kind: 'add' }
  | { kind: 'plan'; accounts: Account[] }
  | { kind: 'delete'; account: Account };

export function AccountsScreen({ workspace }: { workspace: Workspace }) {
  const { accounts, setAccounts, tickets, members, events, logEvent } =
    workspace;
  const actions = useAccountActions(workspace);
  const people = namesOfMembersWith('accounts', members);
  // Someone who left may still have accounts.
  const owners = [
    ...new Set([...people, ...accounts.map(({ owner }) => owner)]),
  ];
  const [filters, setFilters] = useState(noFilters);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const toast = useToast();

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
      width: '22%',
      render: ({ id, name }) => (
        <a className="record-link" href={hrefOf('accounts', id)}>
          {name}
        </a>
      ),
      secondary: (account) => account.id,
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
            <Button variant="text" aria-label={`Actions for ${account.name}`}>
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
                  onClick: () => actions.reactivate(account),
                }
              : {
                  label: 'Suspend',
                  onClick: () => actions.suspend([account]),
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

  return (
    <>
      <PageHeader
        title="Accounts"
        description={`${countOf(accounts.length, 'account')} · ${countOf(totalSeats(accounts), 'seat')}`}
        actions={
          <Button variant="primary" onClick={() => setDialog({ kind: 'add' })}>
            Add account
          </Button>
        }
      />
      <StatTiles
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
        </div>
        <Table
          label="Accounts"
          columns={columns}
          data={shown}
          rowKey={(account) => account.id}
          pageSize={10}
          page={page}
          onPageChange={setPage}
          selectedKeys={selected.map(({ id }) => id)}
          onSelectionChange={setSelectedIds}
          selectionActions={
            <>
              <DropdownMenu
                trigger={<Button variant="text">Reassign owner ▾</Button>}
                items={people.map((owner) => ({
                  label: owner,
                  onClick: () => actions.reassign(selected, owner),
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
                onClick={() => actions.suspend(selected.filter(isPaying))}
              >
                Suspend
              </Button>
            </>
          }
          empty={
            accounts.length === 0 ? (
              <EmptyState title="No accounts yet">
                Accounts you add appear here.
              </EmptyState>
            ) : (
              <EmptyState
                kind="no-results"
                title="No accounts match these filters"
                actions={
                  <Button onClick={() => filterBy(noFilters)}>
                    Clear all filters
                  </Button>
                }
              >
                Try a different search term, status or owner.
              </EmptyState>
            )
          }
        />
      </Panel>

      {dialog?.kind === 'add' && (
        <AddAccountModal
          id={nextAccountId(accounts, events)}
          owners={people}
          defaultOwner={shortName(workspace.user)}
          onClose={closeDialog}
          onAdd={(account) => {
            setAccounts([account, ...accounts]);
            // Shows the new account, which is first in the list.
            filterBy(noFilters);
            closeDialog();
            logEvent('account.create', account.name, { accountId: account.id });
            toast.show({ status: 'success', title: `${account.name} added` });
          }}
        />
      )}
      {dialog?.kind === 'plan' && (
        <ChangePlanModal
          accounts={dialog.accounts}
          onClose={closeDialog}
          onChange={(plan) => {
            actions.changePlan(dialog.accounts, plan);
            closeDialog();
          }}
        />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteAccountDialog
          account={dialog.account}
          tickets={tickets}
          onClose={closeDialog}
          onDelete={() => {
            actions.remove(dialog.account);
            closeDialog();
          }}
        />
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
    (filters.owner === 'all' || filters.owner === owner)
  );
}

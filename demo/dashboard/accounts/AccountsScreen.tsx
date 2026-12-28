import { useState, type Dispatch, type SetStateAction } from 'react';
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
import { countOf, formatCount, formatDate } from '../format';
import { people, peopleOptions } from '../people';
import type { Account, AccountStatus } from './accounts';
import { AddAccountModal } from './AddAccountModal';
import { ChangePlanModal } from './ChangePlanModal';
import { DeleteAccountDialog } from './DeleteAccountDialog';

const statusColors = {
  Active: 'success',
  Onboarding: 'info',
  'Renewal due': 'warning',
  Suspended: 'error',
} as const;

const statuses = Object.keys(statusColors) as AccountStatus[];

const statusOptions = [
  { value: 'all', label: 'All statuses' },
  ...statuses.map((status) => ({ value: status, label: status })),
];

const ownerOptions = [{ value: 'all', label: 'All owners' }, ...peopleOptions];

const noFilters = { query: '', status: 'all', owner: 'all' };

type OpenDialog =
  | { kind: 'add' }
  | { kind: 'plan'; accounts: Account[] }
  | { kind: 'delete'; account: Account };

export function AccountsScreen(props: {
  accounts: Account[];
  setAccounts: Dispatch<SetStateAction<Account[]>>;
}) {
  const { accounts, setAccounts } = props;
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

  /** Changes accounts and offers to undo it. */
  function update(changed: Account[], change: Partial<Account>, done: string) {
    const ids = changed.map(({ id }) => id);
    setAccounts((all) =>
      all.map((account) =>
        ids.includes(account.id) ? { ...account, ...change } : account,
      ),
    );
    toast.show({
      status: 'success',
      title: done,
      actions: [
        {
          label: 'Undo',
          onClick: () =>
            setAccounts((all) =>
              all.map((account) => {
                const before = changed.find(({ id }) => id === account.id);
                return before
                  ? { ...account, ...pick(before, Object.keys(change)) }
                  : account;
              }),
            ),
        },
      ],
    });
  }

  const suspend = (changed: Account[]) =>
    update(
      changed,
      { status: 'Suspended' },
      `${countOf(changed.length, 'account')} suspended`,
    );

  const columns: TableColumn<Account>[] = [
    {
      key: 'name',
      title: 'Account',
      width: '22%',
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
      title: 'ARR',
      width: 92,
      mono: true,
      render: (account) => `$${account.revenue}K`,
      compare: (a, b) => a.revenue - b.revenue,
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
                  onClick: () =>
                    update(
                      [account],
                      { status: 'Active' },
                      `${account.name} reactivated`,
                    ),
                }
              : { label: 'Suspend', onClick: () => suspend([account]) },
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
        description={`${countOf(accounts.length, 'account')} · ${countOf(countSeats(accounts), 'seat')}`}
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
            placeholder="Search accounts, owners, IDs…"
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
            options={ownerOptions}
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
                  onClick: () =>
                    update(
                      selected,
                      { owner },
                      `${countOf(selected.length, 'account')} reassigned to ${owner}`,
                    ),
                }))}
              />
              <Button
                variant="text"
                onClick={() => setDialog({ kind: 'plan', accounts: selected })}
              >
                Change plan
              </Button>
              <Button variant="text" onClick={() => suspend(selected)}>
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
          onClose={closeDialog}
          onAdd={(account) => {
            setAccounts([account, ...accounts]);
            // Shows the new account, which is first in the list.
            filterBy(noFilters);
            closeDialog();
            toast.show({ status: 'success', title: `${account.name} added` });
          }}
        />
      )}
      {dialog?.kind === 'plan' && (
        <ChangePlanModal
          accounts={dialog.accounts}
          onClose={closeDialog}
          onChange={(plan) => {
            update(
              dialog.accounts,
              { plan },
              `${countOf(dialog.accounts.length, 'account')} moved to ${plan}`,
            );
            closeDialog();
          }}
        />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteAccountDialog
          account={dialog.account}
          onClose={closeDialog}
          onDelete={() => {
            const { id, name } = dialog.account;
            setAccounts(accounts.filter((account) => account.id !== id));
            closeDialog();
            toast.show({ title: `${name} deleted` });
          }}
        />
      )}
    </>
  );
}

/** Only some fields of an account, so that undo keeps any later changes. */
const pick = (account: Account, fields: string[]): Partial<Account> =>
  Object.fromEntries(
    Object.entries(account).filter(([field]) => fields.includes(field)),
  );

const countSeats = (accounts: Account[]) =>
  accounts.reduce((total, { seats }) => total + seats, 0);

function matches(account: Account, filters: typeof noFilters) {
  const { id, name, owner, plan, status } = account;
  const query = filters.query.trim().toLowerCase();
  return (
    [id, name, owner, plan, status].some((value) =>
      value.toLowerCase().includes(query),
    ) &&
    (filters.status === 'all' || filters.status === status) &&
    (filters.owner === 'all' || filters.owner === owner)
  );
}

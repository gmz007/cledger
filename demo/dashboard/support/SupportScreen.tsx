import { useQueries } from '@tanstack/react-query';
import { useState } from 'react';
import {
  Button,
  DropdownMenu,
  EmptyState,
  Input,
  PageHeader,
  Panel,
  Select,
  Table,
  useToast,
  type TableColumn,
} from 'cledger';
import { accountsQuery } from '../data/accounts';
import { membersQuery } from '../data/members';
import { ticketsQuery, updateTickets } from '../data/tickets';
import { useChange } from '../data/useChange';
import { hrefOf, openScreen } from '../screens';
import { countOf } from '../shared/format';
import { LoadFailed, LoadingTiles, stateOf } from '../shared/loading';
import { toOptions } from '../shared/toOptions';
import { canOpen, namesOfMembersWith, type Member } from '../users/members';
import { SavedViews } from '../views/SavedViews';
import { AssignmentRulesModal } from './AssignmentRulesModal';
import { NewTicketModal } from './NewTicketModal';
import { TicketDrawer } from './TicketDrawer';
import {
  describeChanges,
  formatTimeLeft,
  isBreachingSoon,
  priorities,
  priorityOptions,
  type Ticket,
  type TicketChanges,
} from './tickets';

const statusOptions = [
  { value: 'Open', label: 'Open' },
  { value: 'Snoozed', label: 'Snoozed' },
  { value: 'Closed', label: 'Closed' },
  { value: 'all', label: 'All statuses' },
];

const priorityFilterOptions = [
  { value: 'all', label: 'All priorities' },
  ...priorityOptions,
];

const defaultFilters = {
  query: '',
  priority: 'all',
  assignee: 'all',
  status: 'Open',
};

export function SupportScreen(props: {
  user: Member;
  ticketId?: string;
  onCloseTicket: () => void;
}) {
  const { user, ticketId, onCloseTicket } = props;
  const queries = useQueries({
    queries: [accountsQuery, ticketsQuery(), membersQuery],
  });
  const { isLoading, failed } = stateOf(queries);
  const [
    { data: accounts = [] },
    { data: tickets = [] },
    { data: members = [] },
  ] = queries;
  const [filters, setFilters] = useState(defaultFilters);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [dialog, setDialog] = useState<'new' | 'rules' | null>(null);
  const toast = useToast();

  const people = namesOfMembersWith('support', members);
  const accountNames = new Map(accounts.map(({ id, name }) => [id, name]));
  const nameOf = ({ accountId }: Ticket) => accountNames.get(accountId) ?? '';

  const shown = tickets.filter((ticket) =>
    matches(ticket, nameOf(ticket), filters),
  );
  // Only rows that match, so that an action can't reach one that is hidden.
  const selected = shown
    .map(({ id }) => id)
    .filter((id) => selectedIds.includes(id));
  const open = tickets.filter(({ status }) => status === 'Open');
  const breaching = open.filter(isBreachingSoon);
  const unassigned = open.filter(({ assignee }) => assignee === null);
  const openTicket = tickets.find(({ id }) => id === ticketId);

  function filterBy(change: Partial<typeof defaultFilters>) {
    setFilters({ ...filters, ...change });
    setPage(1);
  }

  const update = useChange(updateTickets, (_, { ids, changes }) =>
    toast.show({
      status: 'success',
      title: `${countOf(ids.length, 'ticket')} ${describeChanges(changes)}`,
    }),
  );
  const running = update.isPending ? update.variables.changes : null;
  const updateSelected = (changes: TicketChanges) =>
    update.mutate({ ids: selected, changes });

  const columns: TableColumn<Ticket>[] = [
    { key: 'id', title: 'ID', mono: true, width: 108 },
    {
      key: 'subject',
      title: 'Subject',
      onClick: ({ id }) => openScreen('support', id),
    },
    {
      key: 'account',
      title: 'Account',
      width: '15%',
      render: nameOf,
      href: ({ accountId }) =>
        canOpen(user, 'accounts') ? hrefOf('accounts', accountId) : undefined,
    },
    {
      key: 'priority',
      title: 'Priority',
      width: 112,
      render: ({ priority }) =>
        priority === 'Urgent' ? (
          <span className="urgent">{priority}</span>
        ) : (
          priority
        ),
      compare: (a, b) =>
        priorities.indexOf(a.priority) - priorities.indexOf(b.priority),
    },
    { key: 'assignee', title: 'Assignee', width: 124 },
    {
      key: 'minutesLeft',
      title: 'SLA',
      width: 96,
      mono: true,
      render: (ticket) => (
        <span className={isBreachingSoon(ticket) ? 'urgent' : undefined}>
          {formatTimeLeft(ticket.minutesLeft)}
        </span>
      ),
      compare: (a, b) => a.minutesLeft - b.minutesLeft,
    },
    { key: 'updated', title: 'Updated', mono: true, width: 176 },
  ];

  if (failed.length > 0)
    return <LoadFailed title="Support queue" failed={failed} />;

  return (
    <>
      <PageHeader
        title="Support queue"
        description={
          isLoading
            ? 'Loading…'
            : `${countOf(open.length, 'open ticket')} · target 10`
        }
        actions={
          <>
            <Button disabled={isLoading} onClick={() => setDialog('rules')}>
              Assignment rules
            </Button>
            <Button
              variant="primary"
              disabled={isLoading}
              onClick={() => setDialog('new')}
            >
              New ticket
            </Button>
          </>
        }
      />
      <LoadingTiles
        isLoading={isLoading}
        items={[
          { label: 'Open', value: open.length },
          {
            label: 'Breaching SLA',
            value: breaching.length,
            detail: 'Within 2 hours',
            trend: breaching.length > 0 ? 'bad' : undefined,
          },
          { label: 'Unassigned', value: unassigned.length },
          {
            label: 'Median first response',
            value: '1h 42m',
            detail: '−12m vs. last week',
            trend: 'good',
          },
        ]}
      />
      <Panel flush>
        <div className="filters">
          <Input
            type="search"
            aria-label="Search tickets"
            placeholder="Search subject, ID or account…"
            value={filters.query}
            onChange={(event) => filterBy({ query: event.target.value })}
          />
          <Select
            aria-label="Priority"
            options={priorityFilterOptions}
            value={filters.priority}
            onChange={(priority) => filterBy({ priority })}
          />
          <Select
            aria-label="Assignee"
            options={[
              { value: 'all', label: 'All assignees' },
              { value: 'nobody', label: 'Unassigned' },
              ...toOptions(people),
            ]}
            value={filters.assignee}
            onChange={(assignee) => filterBy({ assignee })}
          />
          <Select
            aria-label="Status"
            options={statusOptions}
            value={filters.status}
            onChange={(status) => filterBy({ status })}
          />
          <SavedViews list="tickets" filters={filters} onApply={filterBy} />
        </div>
        <Table
          label="Tickets"
          density="compact"
          columns={columns}
          data={shown}
          loading={isLoading}
          rowKey={(ticket) => ticket.id}
          pageSize={10}
          page={page}
          onPageChange={setPage}
          selectedKeys={selected}
          onSelectionChange={setSelectedIds}
          selectionActions={
            <>
              <DropdownMenu
                trigger={
                  <Button
                    variant="text"
                    loading={running?.assignee !== undefined}
                  >
                    Assign&ensp;▾
                  </Button>
                }
                items={people.map((assignee) => ({
                  label: assignee,
                  onClick: () => updateSelected({ assignee }),
                }))}
              />
              <DropdownMenu
                trigger={
                  <Button
                    variant="text"
                    loading={running?.priority !== undefined}
                  >
                    Change priority&ensp;▾
                  </Button>
                }
                items={priorities.map((priority) => ({
                  label: priority,
                  onClick: () => updateSelected({ priority }),
                }))}
              />
              <Button
                variant="text"
                loading={running?.status !== undefined}
                onClick={() => updateSelected({ status: 'Closed' })}
              >
                Close
              </Button>
            </>
          }
          empty={
            <EmptyState
              kind="no-results"
              title="No tickets match these filters"
              description="Try a different search term, or another status."
              actions={
                <Button onClick={() => filterBy(defaultFilters)}>
                  Show all open tickets
                </Button>
              }
            />
          }
        />
      </Panel>

      {dialog === 'new' && (
        <NewTicketModal accounts={accounts} onClose={() => setDialog(null)} />
      )}
      {dialog === 'rules' && (
        <AssignmentRulesModal
          people={people}
          waiting={unassigned.length}
          onClose={() => setDialog(null)}
        />
      )}
      {openTicket && (
        <TicketDrawer
          // Another ticket can be opened from the links in this one.
          key={openTicket.id}
          user={user}
          ticket={openTicket}
          accountName={nameOf(openTicket)}
          people={people}
          onClose={onCloseTicket}
        />
      )}
    </>
  );
}

function matches(
  ticket: Ticket,
  account: string,
  filters: typeof defaultFilters,
) {
  const { id, subject, priority, assignee, status } = ticket;
  const query = filters.query.trim().toLowerCase();
  return (
    [id, subject, account].some((value) =>
      value.toLowerCase().includes(query),
    ) &&
    (filters.priority === 'all' || filters.priority === priority) &&
    (filters.assignee === 'all' ||
      filters.assignee === (assignee ?? 'nobody')) &&
    (filters.status === 'all' || filters.status === status)
  );
}

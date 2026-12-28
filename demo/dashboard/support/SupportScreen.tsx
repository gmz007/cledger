import { useState } from 'react';
import {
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
import type { EventCode } from '../audit/events';
import { hrefOf, openScreen } from '../screens';
import { countOf } from '../shared/format';
import { toOptions } from '../shared/toOptions';
import { canOpen, namesOfMembersWith, shortName } from '../users/members';
import type { Workspace } from '../workspace';
import { TicketDrawer } from './TicketDrawer';
import {
  formatTimeLeft,
  isBreachingSoon,
  priorities,
  priorityOptions,
  type Ticket,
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
  workspace: Workspace;
  ticketId?: string;
  onCloseTicket: () => void;
}) {
  const { workspace, ticketId, onCloseTicket } = props;
  const { accounts, tickets, setTickets, members, user, logEvent } = workspace;
  const [filters, setFilters] = useState(defaultFilters);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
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

  function update(ids: string[], change: Partial<Ticket>, event: EventCode) {
    setTickets((all) =>
      all.map((ticket) =>
        ids.includes(ticket.id) ? { ...ticket, ...change } : ticket,
      ),
    );
    for (const { id, accountId } of tickets) {
      if (ids.includes(id)) logEvent(event, id, { accountId });
    }
  }

  function updateSelected(change: Partial<Ticket>, done: string) {
    update(
      selected,
      change,
      change.status === 'Closed' ? 'ticket.close' : 'ticket.update',
    );
    toast.show({
      status: 'success',
      title: `${countOf(selected.length, 'ticket')} ${done}`,
    });
  }

  const columns: TableColumn<Ticket>[] = [
    { key: 'id', title: 'ID', mono: true, width: 108 },
    {
      key: 'subject',
      title: 'Subject',
      width: '25%',
      onClick: ({ id }) => openScreen('support', id),
    },
    {
      key: 'account',
      title: 'Account',
      width: '15%',
      render: (ticket) =>
        canOpen(user, 'accounts') ? (
          <a
            className="record-link"
            href={hrefOf('accounts', ticket.accountId)}
          >
            {nameOf(ticket)}
          </a>
        ) : (
          nameOf(ticket)
        ),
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
    { key: 'assignee', title: 'Assignee' },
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
    { key: 'updated', title: 'Updated', mono: true, width: 140 },
  ];

  return (
    <>
      <PageHeader
        title="Support queue"
        description={`${countOf(open.length, 'open ticket')} · target 10`}
      />
      <StatTiles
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
        </div>
        <Table
          label="Tickets"
          density="compact"
          columns={columns}
          data={shown}
          rowKey={(ticket) => ticket.id}
          pageSize={10}
          page={page}
          onPageChange={setPage}
          selectedKeys={selected}
          onSelectionChange={setSelectedIds}
          selectionActions={
            <>
              <DropdownMenu
                trigger={<Button variant="text">Assign ▾</Button>}
                items={people.map((assignee) => ({
                  label: assignee,
                  onClick: () =>
                    updateSelected({ assignee }, `assigned to ${assignee}`),
                }))}
              />
              <DropdownMenu
                trigger={<Button variant="text">Change priority ▾</Button>}
                items={priorities.map((priority) => ({
                  label: priority,
                  onClick: () =>
                    updateSelected(
                      { priority },
                      `set to ${priority.toLowerCase()} priority`,
                    ),
                }))}
              />
              <Button
                variant="text"
                onClick={() => updateSelected({ status: 'Closed' }, 'closed')}
              >
                Close
              </Button>
            </>
          }
          empty={
            <EmptyState
              kind="no-results"
              title="No tickets match these filters"
              actions={
                <Button onClick={() => filterBy(defaultFilters)}>
                  Show all open tickets
                </Button>
              }
            >
              Try a different search term, or another status.
            </EmptyState>
          }
        />
      </Panel>

      {openTicket && (
        <TicketDrawer
          ticket={openTicket}
          accountName={nameOf(openTicket)}
          author={shortName(user)}
          people={people}
          onClose={onCloseTicket}
          onChange={(change, event = 'ticket.update') =>
            update([openTicket.id], change, event)
          }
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

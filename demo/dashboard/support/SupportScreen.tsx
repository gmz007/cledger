import { useState, type Dispatch, type SetStateAction } from 'react';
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
import { countOf } from '../format';
import { people, peopleOptions } from '../people';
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

const assigneeFilterOptions = [
  { value: 'all', label: 'All assignees' },
  { value: 'nobody', label: 'Unassigned' },
  ...peopleOptions,
];

const defaultFilters = {
  query: '',
  priority: 'all',
  assignee: 'all',
  status: 'Open',
};

export function SupportScreen(props: {
  tickets: Ticket[];
  setTickets: Dispatch<SetStateAction<Ticket[]>>;
}) {
  const { tickets, setTickets } = props;
  const [filters, setFilters] = useState(defaultFilters);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [openTicketId, setOpenTicketId] = useState<string | null>(null);
  const toast = useToast();

  const shown = tickets.filter((ticket) => matches(ticket, filters));
  // Only rows that match, so that an action can't reach one that is hidden.
  const selected = shown
    .map(({ id }) => id)
    .filter((id) => selectedIds.includes(id));
  const open = tickets.filter(({ status }) => status === 'Open');
  const breaching = open.filter(isBreachingSoon);
  const unassigned = open.filter(({ assignee }) => assignee === null);
  const openTicket = tickets.find(({ id }) => id === openTicketId);

  function filterBy(change: Partial<typeof defaultFilters>) {
    setFilters({ ...filters, ...change });
    setPage(1);
  }

  function update(ids: string[], change: Partial<Ticket>) {
    setTickets((all) =>
      all.map((ticket) =>
        ids.includes(ticket.id) ? { ...ticket, ...change } : ticket,
      ),
    );
  }

  function updateSelected(change: Partial<Ticket>, done: string) {
    update(selected, change);
    toast.show({
      status: 'success',
      title: `${countOf(selected.length, 'ticket')} ${done}`,
    });
  }

  const columns: TableColumn<Ticket>[] = [
    { key: 'id', title: 'ID', mono: true, width: 116 },
    {
      key: 'subject',
      title: 'Subject',
      width: '28%',
      onClick: (ticket) => setOpenTicketId(ticket.id),
    },
    { key: 'account', title: 'Account' },
    {
      key: 'priority',
      title: 'Priority',
      width: 116,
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
    { key: 'updated', title: 'Updated', mono: true, width: 148 },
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
            options={assigneeFilterOptions}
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
          onClose={() => setOpenTicketId(null)}
          onChange={(change) => update([openTicket.id], change)}
        />
      )}
    </>
  );
}

function matches(ticket: Ticket, filters: typeof defaultFilters) {
  const { id, subject, account, priority, assignee, status } = ticket;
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

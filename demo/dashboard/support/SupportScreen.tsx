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
import { getAccountNames } from '../api/accounts';
import { getMembers } from '../api/members';
import { useLoad } from '../../shared/useLoad';
import {
  getTicket,
  getTicketSummary,
  searchTickets,
  updateTickets,
  type NamedTicket,
  type TicketSummary,
} from '../api/tickets';
import { useChange } from '../../shared/useChange';
import { hrefOf, openScreen } from '../screens';
import { countOf } from '../../shared/format';
import { LoadFailed } from '../shared/LoadFailed';
import { LoadingTiles } from '../../shared/loading';
import { toOptions } from '../../shared/toOptions';
import { UnknownRecord } from '../shared/UnknownRecord';
import {
  ListFailed,
  SelectionFailed,
  useList,
  useSelectedRows,
} from '../../shared/useList';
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
  shortenTime,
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

/** Until it is loaded. */
const noSummary: TicketSummary = { open: 0, breaching: 0, unassigned: 0 };

export function SupportScreen(props: {
  user: Member;
  ticketId?: string;
  onCloseTicket: () => void;
}) {
  const { user, ticketId, onCloseTicket } = props;
  const { data, isLoading, error, retry } = useLoad(() =>
    Promise.all([getTicketSummary(), getAccountNames(), getMembers()]),
  );
  const [summary = noSummary, accounts = [], members = []] = data ?? [];
  const list = useList('support', searchTickets, defaultFilters);
  const selection = useSelectedRows(searchTickets, list.appliedFilters);
  const opened = useLoad(
    async () => (ticketId ? getTicket(ticketId) : null),
    [ticketId],
  );
  // One from the list opens at once. A link can open any other.
  const openTicket = opened.data ?? list.rows.find(({ id }) => id === ticketId);
  const [dialog, setDialog] = useState<'new' | 'rules' | null>(null);
  const toast = useToast();

  const people = namesOfMembersWith('support', members);

  const update = useChange(updateTickets, (_, { ids, changes }) =>
    toast.show({
      status: 'success',
      title: `${countOf(ids.length, 'ticket')} ${describeChanges(changes)}`,
    }),
  );
  const running = update.input?.changes;
  const updateSelected = (changes: TicketChanges) =>
    update.run({ ids: selection.rows.map(({ id }) => id), changes });

  const columns: TableColumn<NamedTicket>[] = [
    { key: 'id', title: 'ID', mono: true, width: 108 },
    {
      key: 'subject',
      title: 'Subject',
      onClick: ({ id }) => openScreen('support', id),
    },
    {
      key: 'accountName',
      title: 'Account',
      width: '15%',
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
      sortable: true,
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
      sortable: true,
    },
    {
      key: 'updated',
      title: 'Updated',
      mono: true,
      width: 92,
      render: ({ updated }) => shortenTime(updated),
    },
  ];

  if (error)
    return (
      <LoadFailed
        title="Support queue"
        error={error}
        onRetry={() => {
          retry();
          list.retry();
          opened.retry();
        }}
      />
    );

  return (
    <>
      <PageHeader
        title="Support queue"
        description={
          isLoading
            ? 'Loading…'
            : `${countOf(summary.open, 'open ticket')} · target 10`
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
      {ticketId && opened.data === null && (
        <UnknownRecord name={`Ticket ${ticketId}`} onClose={onCloseTicket} />
      )}
      <LoadingTiles
        isLoading={isLoading}
        items={[
          { label: 'Open', value: summary.open },
          {
            label: 'Breaching SLA',
            value: summary.breaching,
            detail: 'Within 2 hours',
            trend: summary.breaching > 0 ? 'bad' : undefined,
          },
          { label: 'Unassigned', value: summary.unassigned },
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
            value={list.filters.query}
            onChange={(event) => list.searchFor(event.target.value)}
          />
          <Select
            aria-label="Priority"
            options={priorityFilterOptions}
            value={list.filters.priority}
            onChange={(priority) => list.filterBy({ priority })}
          />
          <Select
            aria-label="Assignee"
            options={[
              { value: 'all', label: 'All assignees' },
              { value: 'nobody', label: 'Unassigned' },
              ...toOptions(people),
            ]}
            value={list.filters.assignee}
            onChange={(assignee) => list.filterBy({ assignee })}
          />
          <Select
            aria-label="Status"
            options={statusOptions}
            value={list.filters.status}
            onChange={(status) => list.filterBy({ status })}
          />
          <SavedViews
            list="tickets"
            filters={list.filters}
            onApply={list.filterBy}
          />
        </div>
        <Table
          label="Tickets"
          density="compact"
          columns={columns}
          {...list.tableProps}
          rowKey={(ticket) => ticket.id}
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
                      disabled={selection.isLoading}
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
                  disabled={selection.isLoading}
                  loading={running?.status !== undefined}
                  onClick={() => updateSelected({ status: 'Closed' })}
                >
                  Close
                </Button>
              </>
            )
          }
          empty={
            list.error ? (
              <ListFailed error={list.error} onRetry={list.retry} />
            ) : (
              <EmptyState
                kind="no-results"
                title="No tickets match these filters"
                description="Try a different search term, or another status."
                actions={
                  <Button onClick={() => list.filterBy(defaultFilters)}>
                    Show all open tickets
                  </Button>
                }
              />
            )
          }
        />
      </Panel>

      {dialog === 'new' && (
        <NewTicketModal accounts={accounts} onClose={() => setDialog(null)} />
      )}
      {dialog === 'rules' && (
        <AssignmentRulesModal
          people={people}
          waiting={summary.unassigned}
          onClose={() => setDialog(null)}
        />
      )}
      {openTicket && (
        <TicketDrawer
          // Another ticket can be opened from the links in this one.
          key={openTicket.id}
          user={user}
          ticket={openTicket}
          accountName={openTicket.accountName}
          people={people}
          onClose={onCloseTicket}
        />
      )}
    </>
  );
}

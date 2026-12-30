import { useQueries } from '@tanstack/react-query';
import { useState } from 'react';
import {
  Button,
  DateRangePicker,
  EmptyState,
  Input,
  PageHeader,
  Panel,
  Select,
  Table,
  type DateRange,
  type TableColumn,
} from 'cledger';
import { auditRetentionQuery, eventsQuery } from '../api/api';
import { formatTime, isWithin, today } from '../shared/dates';
import { ExportButton, type ExportColumn } from '../shared/ExportButton';
import { countOf } from '../shared/format';
import { LoadFailed, stateOf } from '../shared/loading';
import { toOptions } from '../shared/toOptions';
import { eventNames, type AuditEvent } from './events';
import { RetentionModal } from './RetentionModal';

/** The kinds of record that events are about, from the start of their code. */
const areas = [
  { value: 'all', label: 'All events' },
  { value: 'account', label: 'Accounts' },
  { value: 'invoice', label: 'Invoices' },
  { value: 'payment', label: 'Payments' },
  { value: 'usage', label: 'Usage' },
  { value: 'ticket', label: 'Tickets' },
  { value: 'member', label: 'Members' },
  { value: 'role', label: 'Roles' },
  { value: 'access', label: 'Access requests' },
  { value: 'apikey', label: 'API keys' },
  { value: 'integration', label: 'Integrations' },
  { value: 'webhook', label: 'Webhooks' },
  { value: 'settings', label: 'Settings' },
  { value: 'auth', label: 'Signing in' },
];

const resultOptions = [
  { value: 'all', label: 'All results' },
  ...toOptions(['Success', 'Failed', 'Denied']),
];

const columns: TableColumn<AuditEvent & { number: number }>[] = [
  {
    key: 'time',
    title: 'Time (UTC)',
    mono: true,
    width: 176,
    render: ({ time }) => formatTime(time),
  },
  { key: 'actor', title: 'Actor' },
  { key: 'event', title: 'Event', mono: true, width: 176 },
  { key: 'target', title: 'Target', width: '26%' },
  {
    key: 'result',
    title: 'Result',
    width: 100,
    render: ({ result }) =>
      result === 'Success' ? result : <span className="urgent">{result}</span>,
  },
  { key: 'address', title: 'Source IP', mono: true, width: 140 },
];

const noFilters = {
  query: '',
  area: 'all',
  actor: 'all',
  result: 'all',
  period: null as DateRange | null,
};

const exportColumns: ExportColumn<AuditEvent>[] = [
  { title: 'Time (UTC)', valueOf: ({ time }) => time },
  { title: 'Actor', valueOf: ({ actor }) => actor },
  { title: 'Event', valueOf: ({ event }) => event },
  { title: 'Target', valueOf: ({ target }) => target },
  { title: 'Result', valueOf: ({ result }) => result },
  { title: 'Source IP', valueOf: ({ address }) => address },
];

export function AuditScreen() {
  const queries = useQueries({ queries: [eventsQuery(), auditRetentionQuery] });
  const { isLoading, failed } = stateOf(queries);
  const [{ data: events = [] }, { data: retention }] = queries;
  const [filters, setFilters] = useState(noFilters);
  const [page, setPage] = useState(1);
  const [configuring, setConfiguring] = useState(false);

  const actors = [...new Set(events.map(({ actor }) => actor))].sort();
  const shown = events
    // The place in the log identifies an event, even among others at that time.
    .map((event, index) => ({ ...event, number: events.length - index }))
    .filter((event) => matches(event, filters));

  function filterBy(change: Partial<typeof noFilters>) {
    setFilters({ ...filters, ...change });
    setPage(1);
  }

  if (failed.length > 0)
    return <LoadFailed title="Audit log" failed={failed} />;

  return (
    <>
      <PageHeader
        title="Audit log"
        description={
          isLoading
            ? 'Loading…'
            : `${countOf(events.length, 'event')} since 24 Aug 2026 · kept for ${retention?.months} months`
        }
        actions={
          <>
            <Button disabled={!retention} onClick={() => setConfiguring(true)}>
              Configure retention
            </Button>
            <ExportButton
              name="audit-log"
              noun="event"
              rows={shown}
              columns={exportColumns}
            />
          </>
        }
      />
      <Panel flush>
        <div className="filters">
          <Input
            type="search"
            aria-label="Search events"
            placeholder="Search actor, event or target…"
            value={filters.query}
            onChange={(event) => filterBy({ query: event.target.value })}
          />
          <Select
            aria-label="Event"
            options={areas}
            value={filters.area}
            onChange={(area) => filterBy({ area })}
          />
          <Select
            aria-label="Actor"
            options={[
              { value: 'all', label: 'All actors' },
              ...toOptions(actors),
            ]}
            value={filters.actor}
            onChange={(actor) => filterBy({ actor })}
          />
          <Select
            aria-label="Result"
            options={resultOptions}
            value={filters.result}
            onChange={(result) => filterBy({ result })}
          />
          <DateRangePicker
            className="period"
            aria-label="Period"
            min="2026-08-24"
            max={today}
            value={filters.period}
            onChange={(period) => filterBy({ period })}
          />
        </div>
        <Table
          label="Events"
          density="compact"
          columns={columns}
          data={shown}
          loading={isLoading}
          rowKey={({ number }) => String(number)}
          pageSize={15}
          page={page}
          onPageChange={setPage}
          empty={
            <EmptyState
              kind="no-results"
              title="No events match these filters"
              description="Try a different search term, actor, result or period."
              actions={
                <Button onClick={() => filterBy(noFilters)}>
                  Clear all filters
                </Button>
              }
            />
          }
        />
      </Panel>
      {configuring && retention && (
        <RetentionModal
          saved={retention.months}
          onClose={() => setConfiguring(false)}
        />
      )}
    </>
  );
}

function matches(entry: AuditEvent, filters: typeof noFilters) {
  const { time, actor, event, target, result } = entry;
  const query = filters.query.trim().toLowerCase();
  return (
    [actor, event, eventNames[event], target].some((value) =>
      value.toLowerCase().includes(query),
    ) &&
    (filters.area === 'all' || event.startsWith(`${filters.area}.`)) &&
    (filters.actor === 'all' || filters.actor === actor) &&
    (filters.result === 'all' || filters.result === result) &&
    isWithin(time.slice(0, 10), filters.period)
  );
}

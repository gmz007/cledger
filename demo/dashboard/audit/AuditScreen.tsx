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
import {
  getAuditRetention,
  getEventSummary,
  searchEvents,
  type NumberedEvent,
} from '../api/auditLog';
import { useLoad } from '../../shared/useLoad';
import { formatTime } from '../../shared/dates';
import { today } from '../shared/today';
import { ExportButton, type ExportColumn } from '../shared/ExportButton';
import { countOf } from '../../shared/format';
import { LoadFailed } from '../shared/LoadFailed';
import { toOptions } from '../../shared/toOptions';
import { ListFailed, useList } from '../../shared/useList';
import type { AuditEvent } from './events';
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

const columns: TableColumn<NumberedEvent>[] = [
  {
    key: 'time',
    title: 'Time (UTC)',
    mono: true,
    width: 176,
    render: ({ time }) => formatTime(time),
  },
  { key: 'actor', title: 'Actor' },
  { key: 'event', title: 'Event', mono: true, width: 176 },
  {
    key: 'target',
    title: 'Target',
    width: '26%',
    render: ({ target, reason }) => (reason ? `${target} · ${reason}` : target),
  },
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
  { title: 'Reason', valueOf: ({ reason }) => reason },
  { title: 'Result', valueOf: ({ result }) => result },
  { title: 'Source IP', valueOf: ({ address }) => address },
];

export function AuditScreen() {
  const { data, isLoading, error, retry } = useLoad(() =>
    Promise.all([getEventSummary(), getAuditRetention()]),
  );
  const [summary, retention] = data ?? [];
  const list = useList('audit', searchEvents, noFilters, 15);
  const [configuring, setConfiguring] = useState(false);

  if (error)
    return (
      <LoadFailed
        title="Audit log"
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
        title="Audit log"
        description={
          isLoading
            ? 'Loading…'
            : `${countOf(summary?.events ?? 0, 'event')} since 24 Aug 2026 · kept for ${retention} months`
        }
        actions={
          <>
            <Button disabled={!retention} onClick={() => setConfiguring(true)}>
              Configure retention
            </Button>
            <ExportButton
              name="audit-log"
              noun="event"
              list={list}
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
            value={list.filters.query}
            onChange={(event) => list.searchFor(event.target.value)}
          />
          <Select
            aria-label="Event"
            options={areas}
            value={list.filters.area}
            onChange={(area) => list.filterBy({ area })}
          />
          <Select
            aria-label="Actor"
            options={[
              { value: 'all', label: 'All actors' },
              ...toOptions(summary?.actors ?? []),
            ]}
            value={list.filters.actor}
            onChange={(actor) => list.filterBy({ actor })}
          />
          <Select
            aria-label="Result"
            options={resultOptions}
            value={list.filters.result}
            onChange={(result) => list.filterBy({ result })}
          />
          <DateRangePicker
            className="period"
            aria-label="Period"
            min="2026-08-24"
            max={today}
            value={list.filters.period}
            onChange={(period) => list.filterBy({ period })}
          />
        </div>
        <Table
          label="Events"
          density="compact"
          columns={columns}
          {...list.tableProps}
          rowKey={({ number }) => String(number)}
          empty={
            list.error ? (
              <ListFailed error={list.error} onRetry={list.retry} />
            ) : (
              <EmptyState
                kind="no-results"
                title="No events match these filters"
                description="Try a different search term, actor, result or period."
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
      {configuring && retention && (
        <RetentionModal
          saved={retention}
          onClose={() => setConfiguring(false)}
        />
      )}
    </>
  );
}

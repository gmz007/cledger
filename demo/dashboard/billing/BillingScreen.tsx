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
} from 'cledger';
import type { PaymentMethod } from '../accounts/accounts';
import { accountsQuery } from '../data/accounts';
import { eventsQuery } from '../data/auditLog';
import { invoicesQuery } from '../data/billing';
import { ColumnChartPanel } from '../shared/ColumnChartPanel';
import { addDays, formatDate, isWithin, today } from '../shared/dates';
import { ExportButton, type ExportColumn } from '../shared/ExportButton';
import { countOf, formatMoney, formatShortMoney } from '../shared/format';
import { LoadFailed, LoadingTiles, stateOf } from '../shared/loading';
import { toOptions } from '../shared/toOptions';
import type { Member } from '../users/members';
import { BillingRunModal } from './BillingRunModal';
import { CollectionsPanel } from './CollectionsPanel';
import { InvoiceDrawer } from './InvoiceDrawer';
import {
  daysOverdue,
  invoiceStatuses,
  statusOf,
  totalAmount,
  type Invoice,
} from './invoices';
import { InvoiceTable } from './InvoiceTable';

/** The financial year starts in February. */
const quarterStart = '2026-08-01';

/** How long money has been overdue, with the last day of each group. */
const ages = [
  { label: 'Not due', axisLabel: '0', until: 0 },
  { label: '1–30 days', axisLabel: '1–30', until: 30 },
  { label: '31–60 days', axisLabel: '31–60', until: 60 },
  { label: '61–90 days', axisLabel: '61–90', until: 90 },
  { label: 'Over 90 days', axisLabel: '>90', until: Infinity },
];

const paymentMethods: PaymentMethod[] = [
  'Bank transfer',
  'Direct debit',
  'Card',
];

const noFilters = {
  query: '',
  status: 'all',
  method: 'all',
  issued: null as DateRange | null,
};

const exportColumns: ExportColumn<Invoice>[] = [
  { title: 'Invoice', valueOf: ({ id }) => id },
  { title: 'Account', valueOf: ({ billedTo }) => billedTo },
  { title: 'Issued', valueOf: ({ issued }) => issued },
  { title: 'Due', valueOf: ({ due }) => due },
  { title: 'Amount (USD)', valueOf: ({ amount }) => amount },
  { title: 'Payment method', valueOf: ({ paymentMethod }) => paymentMethod },
  { title: 'Status', valueOf: statusOf },
];

export function BillingScreen(props: {
  user: Member;
  invoiceId?: string;
  onCloseInvoice: () => void;
}) {
  const { user, invoiceId, onCloseInvoice } = props;
  const queries = useQueries({
    queries: [accountsQuery, invoicesQuery(), eventsQuery()],
  });
  const { isLoading, failed } = stateOf(queries);
  const [
    { data: accounts = [] },
    { data: invoices = [] },
    { data: events = [] },
  ] = queries;
  const [filters, setFilters] = useState(noFilters);
  const [page, setPage] = useState(1);
  const [isRunning, setIsRunning] = useState(false);

  const issuedThisQuarter = invoices.filter(
    ({ issued }) => issued >= quarterStart,
  );
  const open = invoices.filter(({ status }) => status === 'Open');
  const overdue = open.filter((invoice) => daysOverdue(invoice) > 0);
  const dueSoon = open.filter(
    ({ due }) => due >= today && due <= addDays(today, 14),
  );
  const shown = invoices.filter((invoice) => matches(invoice, filters));
  const openInvoice = invoices.find(({ id }) => id === invoiceId);

  function filterBy(change: Partial<typeof noFilters>) {
    setFilters({ ...filters, ...change });
    setPage(1);
  }

  if (failed.length > 0) return <LoadFailed title="Billing" failed={failed} />;

  return (
    <>
      <PageHeader
        title="Billing"
        description={
          isLoading
            ? 'Loading…'
            : `Every account is invoiced for three months at a time · ${countOf(invoices.length, 'invoice')} in the last year`
        }
        actions={
          <>
            <ExportButton
              name="invoices"
              noun="invoice"
              rows={shown}
              columns={exportColumns}
            />
            <Button variant="primary" onClick={() => setIsRunning(true)}>
              Run billing
            </Button>
          </>
        }
      />
      <LoadingTiles
        isLoading={isLoading}
        items={[
          {
            label: 'Invoiced this quarter',
            value: formatMoney(totalAmount(issuedThisQuarter)),
            detail: `Since ${formatDate(quarterStart)}`,
          },
          {
            label: 'Outstanding',
            value: formatMoney(totalAmount(open)),
            detail: countOf(open.length, 'invoice'),
          },
          {
            label: 'Due within 14 days',
            value: formatMoney(totalAmount(dueSoon)),
            detail: countOf(dueSoon.length, 'invoice'),
          },
          {
            label: 'Overdue',
            value: formatMoney(totalAmount(overdue)),
            detail: countOf(
              new Set(overdue.map(({ accountId }) => accountId)).size,
              'account',
            ),
            trend: overdue.length > 0 ? 'bad' : undefined,
          },
        ]}
      />
      <div className="main-and-side">
        <ColumnChartPanel
          isLoading={isLoading}
          title="Outstanding by age"
          note="Days after the due date"
          columnTitle="Age"
          format={formatShortMoney}
          columns={ages.map(({ label, axisLabel, until }, index) => {
            const from = ages[index - 1]?.until ?? -1;
            return {
              label,
              axisLabel,
              value: totalAmount(
                open.filter((invoice) => {
                  const late = daysOverdue(invoice);
                  return late > from && late <= until;
                }),
              ),
              highlighted: index > 0,
            };
          })}
        />
        <CollectionsPanel
          overdue={overdue}
          events={events}
          isLoading={isLoading}
        />
      </div>
      <Panel flush>
        <div className="filters">
          <Input
            type="search"
            aria-label="Search invoices"
            placeholder="Search invoice or account…"
            value={filters.query}
            onChange={(event) => filterBy({ query: event.target.value })}
          />
          <Select
            aria-label="Status"
            options={[
              { value: 'all', label: 'All statuses' },
              ...toOptions(invoiceStatuses),
            ]}
            value={filters.status}
            onChange={(status) => filterBy({ status })}
          />
          <Select
            aria-label="Payment method"
            options={[
              { value: 'all', label: 'All methods' },
              ...toOptions(paymentMethods),
            ]}
            value={filters.method}
            onChange={(method) => filterBy({ method })}
          />
          <DateRangePicker
            className="period"
            aria-label="Issued"
            max={today}
            value={filters.issued}
            onChange={(issued) => filterBy({ issued })}
          />
        </div>
        <InvoiceTable
          invoices={shown}
          user={user}
          loading={isLoading}
          page={page}
          onPageChange={setPage}
          empty={
            <EmptyState
              kind="no-results"
              title="No invoices match these filters"
              description="Try a different search term, status, method or period."
              actions={
                <Button onClick={() => filterBy(noFilters)}>
                  Clear all filters
                </Button>
              }
            />
          }
        />
      </Panel>

      <Panel title="Payment methods" flush>
        <Table
          label="Payment methods"
          columns={[
            { key: 'method', title: 'Pays by', width: 114 },
            { key: 'accounts', title: 'Accounts', mono: true, width: 96 },
            {
              key: 'overdue',
              title: 'Overdue',
              width: 100,
              mono: true,
              render: ({ overdue }) =>
                overdue > 0 ? formatMoney(overdue) : null,
            },
          ]}
          data={paymentMethods.map((method) => ({
            method,
            accounts: accounts.filter(
              ({ paymentMethod }) => paymentMethod === method,
            ).length,
            overdue: totalAmount(
              overdue.filter(({ paymentMethod }) => paymentMethod === method),
            ),
          }))}
          rowKey={({ method }) => method}
          loading={isLoading}
        />
      </Panel>

      {isRunning && <BillingRunModal onClose={() => setIsRunning(false)} />}
      {openInvoice && (
        <InvoiceDrawer
          invoice={openInvoice}
          hasAccount={accounts.some(({ id }) => id === openInvoice.accountId)}
          onClose={onCloseInvoice}
        />
      )}
    </>
  );
}

function matches(invoice: Invoice, filters: typeof noFilters) {
  const query = filters.query.trim().toLowerCase();
  return (
    [invoice.id, invoice.billedTo].some((value) =>
      value.toLowerCase().includes(query),
    ) &&
    (filters.status === 'all' || filters.status === statusOf(invoice)) &&
    (filters.method === 'all' || filters.method === invoice.paymentMethod) &&
    isWithin(invoice.issued, filters.issued)
  );
}

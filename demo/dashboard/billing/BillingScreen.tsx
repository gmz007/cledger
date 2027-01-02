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
import {
  getBillingSummary,
  getInvoice,
  quarterStart,
  searchInvoices,
  type BillingSummary,
} from '../api/billing';
import { useLoad } from '../../shared/useLoad';
import { paymentMethods } from '../accounts/accounts';
import { openScreen } from '../screens';
import { ColumnChartPanel } from '../shared/ColumnChartPanel';
import { formatDate } from '../../shared/dates';
import { today } from '../shared/today';
import { ExportButton, type ExportColumn } from '../shared/ExportButton';
import { countOf, formatMoney, formatShortMoney } from '../../shared/format';
import { LoadFailed } from '../shared/LoadFailed';
import { LoadingTiles } from '../../shared/loading';
import { toOptions } from '../../shared/toOptions';
import { UnknownRecord } from '../shared/UnknownRecord';
import { ListFailed, useList } from '../../shared/useList';
import type { Member } from '../users/members';
import { BillingRunModal } from './BillingRunModal';
import { CollectionsPanel } from './CollectionsPanel';
import { InvoiceDrawer } from './InvoiceDrawer';
import { ages, invoiceStatuses, statusOf, type Invoice } from './invoices';
import { InvoiceTable } from './InvoiceTable';

const noFilters = {
  query: '',
  status: 'all',
  method: 'all',
  issued: null as DateRange | null,
};

/** Until it is loaded. */
const noSummary: BillingSummary = {
  invoices: 0,
  issuedThisQuarter: 0,
  outstanding: { count: 0, amount: 0 },
  dueSoon: { count: 0, amount: 0 },
  overdue: { count: 0, amount: 0 },
  overdueAccounts: 0,
  overdueFor60Days: 0,
  byAge: [],
  byMethod: paymentMethods.map((method) => ({
    method,
    accounts: 0,
    overdue: 0,
  })),
  reminders: 0,
  retries: 0,
  credits: 0,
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
  const {
    data: summary = noSummary,
    isLoading,
    error,
    retry,
  } = useLoad(getBillingSummary);
  const list = useList('billing', searchInvoices, noFilters);
  const opened = useLoad(
    async () => (invoiceId ? getInvoice(invoiceId) : null),
    [invoiceId],
  );
  // One from the list opens at once. A link can open any other.
  const openInvoice =
    opened.data ?? list.rows.find(({ id }) => id === invoiceId);
  const [isRunning, setIsRunning] = useState(false);

  if (error)
    return (
      <LoadFailed
        title="Billing"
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
        title="Billing"
        description={
          isLoading
            ? 'Loading…'
            : `Accounts are invoiced for three months at a time, and for other work once it’s done · ${countOf(summary.invoices, 'invoice')} in the last year`
        }
        actions={
          <>
            <ExportButton
              name="invoices"
              noun="invoice"
              list={list}
              columns={exportColumns}
            />
            <Button disabled={isLoading} onClick={() => setIsRunning(true)}>
              Run billing
            </Button>
            <Button
              variant="primary"
              onClick={() => openScreen('billing', 'new')}
            >
              New invoice
            </Button>
          </>
        }
      />
      {invoiceId && opened.data === null && (
        <UnknownRecord name={`Invoice ${invoiceId}`} onClose={onCloseInvoice} />
      )}
      <LoadingTiles
        isLoading={isLoading}
        items={[
          {
            label: 'Invoiced this quarter',
            value: formatMoney(summary.issuedThisQuarter),
            detail: `Since ${formatDate(quarterStart)}`,
          },
          {
            label: 'Outstanding',
            value: formatMoney(summary.outstanding.amount),
            detail: countOf(summary.outstanding.count, 'invoice'),
          },
          {
            label: 'Due within 14 days',
            value: formatMoney(summary.dueSoon.amount),
            detail: countOf(summary.dueSoon.count, 'invoice'),
          },
          {
            label: 'Overdue',
            value: formatMoney(summary.overdue.amount),
            detail: countOf(summary.overdueAccounts, 'account'),
            trend: summary.overdue.count > 0 ? 'bad' : undefined,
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
          columns={ages.map(({ label, axisLabel }, index) => ({
            label,
            axisLabel,
            value: summary.byAge[index] ?? 0,
            highlighted: index > 0,
          }))}
        />
        <CollectionsPanel summary={summary} isLoading={isLoading} />
      </div>
      <Panel flush>
        <div className="filters">
          <Input
            type="search"
            aria-label="Search invoices"
            placeholder="Search invoice or account…"
            value={list.filters.query}
            onChange={(event) => list.searchFor(event.target.value)}
          />
          <Select
            aria-label="Status"
            options={[
              { value: 'all', label: 'All statuses' },
              ...toOptions(invoiceStatuses),
            ]}
            value={list.filters.status}
            onChange={(status) => list.filterBy({ status })}
          />
          <Select
            aria-label="Payment method"
            options={[
              { value: 'all', label: 'All methods' },
              ...toOptions(paymentMethods),
            ]}
            value={list.filters.method}
            onChange={(method) => list.filterBy({ method })}
          />
          <DateRangePicker
            className="period"
            aria-label="Issued"
            max={today}
            value={list.filters.issued}
            onChange={(issued) => list.filterBy({ issued })}
          />
        </div>
        <InvoiceTable
          user={user}
          {...list.tableProps}
          empty={
            list.error ? (
              <ListFailed error={list.error} onRetry={list.retry} />
            ) : (
              <EmptyState
                kind="no-results"
                title="No invoices match these filters"
                description="Try a different search term, status, method or period."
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
          data={summary.byMethod}
          rowKey={({ method }) => method}
          loading={isLoading}
        />
      </Panel>

      {isRunning && <BillingRunModal onClose={() => setIsRunning(false)} />}
      {openInvoice && (
        <InvoiceDrawer
          user={user}
          invoice={openInvoice}
          hasAccount={openInvoice.hasAccount}
          onClose={onCloseInvoice}
        />
      )}
    </>
  );
}

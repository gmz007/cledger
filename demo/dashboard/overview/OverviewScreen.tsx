import {
  Badge,
  PageHeader,
  Panel,
  Table,
  Timeline,
  type TableColumn,
} from 'cledger';
import { getAccounts, getRevenue } from '../api/accounts';
import { getInvoices } from '../api/billing';
import { getTickets } from '../api/tickets';
import { getEvents } from '../api/auditLog';
import { useLoad } from '../../shared/useLoad';
import {
  isPaying,
  statusColors,
  totalRevenue,
  totalSeats,
  yearlyRevenue,
  type Account,
} from '../accounts/accounts';
import { toTimelineItem } from '../audit/toTimelineItem';
import { daysOverdue, totalAmount, type Invoice } from '../billing/invoices';
import { hrefOf } from '../screens';
import { daysBetween, formatDate, monthName } from '../../shared/dates';
import { today } from '../shared/today';
import { ColumnChartPanel } from '../shared/ColumnChartPanel';
import {
  countOf,
  formatCount,
  formatMoney,
  formatShortMoney,
} from '../../shared/format';
import { LoadFailed } from '../shared/LoadFailed';
import { LoadingTiles } from '../../shared/loading';
import { isBreachingSoon, type Ticket } from '../support/tickets';
import { canOpen, type Member } from '../users/members';

const inShort = (month: string) => `${monthName(month)} ${month.slice(0, 4)}`;

export function OverviewScreen({ user }: { user: Member }) {
  const { data, isLoading, error, retry } = useLoad(() =>
    Promise.all([
      getAccounts(),
      getInvoices(),
      getTickets(),
      getEvents(),
      getRevenue(),
    ]),
  );
  const [
    accounts = [],
    invoices = [],
    tickets = [],
    events = [],
    closedMonths = [],
  ] = data ?? [];

  const paying = accounts.filter(isPaying);
  const revenue = totalRevenue(paying);
  const lastMonth = closedMonths.at(-1);
  const growth = lastMonth ? revenue / lastMonth.revenue - 1 : 0;
  const newSeats = totalSeats(
    paying.filter(({ since }) => since.slice(0, 7) === today.slice(0, 7)),
  );
  const openTickets = tickets.filter(({ status }) => status === 'Open');
  const breaching = openTickets.filter(isBreachingSoon);
  const overdue = invoices.filter((invoice) => daysOverdue(invoice) > 0);
  const news = events.filter(({ event }) => !event.startsWith('auth.'));
  const renewals = accounts
    .filter(({ status }) => status === 'Renewal due')
    .sort((a, b) => a.renews.localeCompare(b.renews));

  const topAccounts = [...paying]
    .sort((a, b) => yearlyRevenue(b) - yearlyRevenue(a))
    .slice(0, 5);

  const accountColumns: TableColumn<Account>[] = [
    {
      key: 'name',
      title: 'Account',
      width: '22%',
      href: ({ id }) =>
        canOpen(user, 'accounts') ? hrefOf('accounts', id) : undefined,
    },
    { key: 'owner', title: 'Owner', width: '14%' },
    {
      key: 'revenue',
      title: 'Yearly',
      width: 92,
      mono: true,
      render: (account) => formatShortMoney(yearlyRevenue(account)),
    },
  ];
  const renewalColumns: TableColumn<Account>[] = [
    ...accountColumns,
    {
      key: 'renews',
      title: 'Renews',
      width: 176,
      mono: true,
      render: ({ renews }) =>
        `${formatDate(renews)} · ${daysBetween(today, renews)}d`,
    },
    {
      key: 'risk',
      title: 'What is in the way',
      render: ({ id }) => risksOf(id, openTickets, overdue),
    },
  ];

  const topAccountColumns: TableColumn<Account>[] = [
    ...accountColumns,
    { key: 'plan', title: 'Plan', width: 116 },
    {
      key: 'seats',
      title: 'Seats',
      width: 92,
      mono: true,
      render: ({ seats }) => formatCount(seats),
    },
    {
      key: 'status',
      title: 'Status',
      render: ({ status }) => (
        <Badge status={statusColors[status]}>{status}</Badge>
      ),
    },
  ];

  if (error)
    return <LoadFailed title="Overview" error={error} onRetry={retry} />;

  return (
    <>
      <PageHeader
        title="Overview"
        description={
          isLoading
            ? 'Loading…'
            : `${formatDate(today)} · ${countOf(accounts.length, 'account')}`
        }
      />
      <LoadingTiles
        isLoading={isLoading}
        items={[
          {
            label: 'Yearly revenue',
            value: formatShortMoney(revenue),
            detail: `${growth < 0 ? '−' : '+'}${Math.abs(growth * 100).toFixed(1)}% vs. ${lastMonth && monthName(lastMonth.month)}`,
            trend: growth < 0 ? 'bad' : 'good',
          },
          {
            label: 'Paid seats',
            value: formatCount(totalSeats(paying)),
            detail: `+${formatCount(newSeats)} this month`,
            trend: 'good',
          },
          {
            label: 'Open tickets',
            value: openTickets.length,
            detail: `${breaching.length} close to breaching the SLA`,
            trend: breaching.length > 0 ? 'bad' : undefined,
          },
          {
            label: 'Overdue',
            value: formatMoney(totalAmount(overdue)),
            detail: countOf(overdue.length, 'invoice'),
            trend: overdue.length > 0 ? 'bad' : undefined,
          },
        ]}
      />
      <div className="main-and-side">
        <ColumnChartPanel
          isLoading={isLoading}
          title="Yearly revenue by month"
          note={`${monthName(today)} isn’t over yet`}
          columnTitle="Month"
          format={formatShortMoney}
          columns={[
            ...closedMonths.map(({ month, revenue }) => ({
              label: inShort(month),
              axisLabel: monthName(month),
              value: revenue,
            })),
            {
              label: inShort(today),
              axisLabel: monthName(today),
              value: revenue,
              highlighted: true,
            },
          ]}
        />
        <Panel title="Recent activity">
          <Timeline
            items={news.slice(0, 4).map(toTimelineItem)}
            loading={isLoading}
          />
        </Panel>
      </div>
      <Panel
        title="Renewals at risk"
        extra={
          !isLoading && `${formatShortMoney(totalRevenue(renewals))} a year`
        }
        flush
      >
        <Table
          label="Renewals at risk"
          columns={renewalColumns}
          data={renewals}
          loading={isLoading}
          loadingRows={4}
          rowKey={({ id }) => id}
          empty="No renewals at risk. Accounts whose renewal is due appear here."
        />
      </Panel>
      <Panel
        title="Top accounts"
        extra={
          !isLoading &&
          canOpen(user, 'accounts') && (
            <a href={hrefOf('accounts')}>View all {accounts.length}</a>
          )
        }
        flush
      >
        <Table
          label="Top accounts"
          columns={topAccountColumns}
          data={topAccounts}
          loading={isLoading}
          loadingRows={5}
          rowKey={({ id }) => id}
        />
      </Panel>
    </>
  );
}

/** Tickets and invoices that a customer may want settled before renewing. */
function risksOf(accountId: string, openTickets: Ticket[], overdue: Invoice[]) {
  const isTheirs = (record: { accountId: string }) =>
    record.accountId === accountId;
  const invoices = overdue.filter(isTheirs);
  return [
    ...openTickets.filter(isTheirs).map(({ subject }) => subject),
    ...(invoices.length > 0
      ? [`${formatMoney(totalAmount(invoices))} overdue`]
      : []),
  ].join(' · ');
}

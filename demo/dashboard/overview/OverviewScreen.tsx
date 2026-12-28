import { PageHeader, Panel, StatTiles, Table, type TableColumn } from 'cledger';
import {
  initialAccounts,
  isPaying,
  totalRevenue,
  totalSeats,
  yearlyRevenue,
  type Account,
} from '../accounts/accounts';
import { ActivityList } from '../audit/ActivityList';
import { daysOverdue, totalAmount, type Invoice } from '../billing/invoices';
import { hrefOf } from '../screens';
import {
  addMonths,
  daysBetween,
  formatDate,
  monthName,
  today,
} from '../shared/dates';
import { ColumnChartPanel } from '../shared/ColumnChartPanel';
import {
  countOf,
  formatCount,
  formatMoney,
  formatShortMoney,
} from '../shared/format';
import { isBreachingSoon, type Ticket } from '../support/tickets';
import { canOpen } from '../users/members';
import type { Workspace } from '../workspace';

const lastMonth = addMonths(`${today.slice(0, 7)}-01`, -1);

/** The eleven months that are over. What happens now doesn't change them. */
const closedMonths = Array.from({ length: 11 }, (_, index) => {
  const month = addMonths(lastMonth, index - 10);
  const accounts = initialAccounts.filter(
    ({ since }) => since.slice(0, 7) <= month.slice(0, 7),
  );
  return { month, revenue: totalRevenue(accounts) };
});

const inShort = (month: string) => `${monthName(month)} ${month.slice(0, 4)}`;

export function OverviewScreen({ workspace }: { workspace: Workspace }) {
  const { accounts, invoices, tickets, events, user } = workspace;

  const paying = accounts.filter(isPaying);
  const revenue = totalRevenue(paying);
  const growth = revenue / closedMonths.at(-1)!.revenue - 1;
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

  const columns: TableColumn<Account>[] = [
    {
      key: 'name',
      title: 'Account',
      width: '22%',
      render: ({ id, name }) =>
        canOpen(user, 'accounts') ? (
          <a className="record-link" href={hrefOf('accounts', id)}>
            {name}
          </a>
        ) : (
          name
        ),
    },
    { key: 'owner', title: 'Owner', width: '14%' },
    {
      key: 'revenue',
      title: 'Yearly',
      width: 92,
      mono: true,
      render: (account) => formatShortMoney(yearlyRevenue(account)),
    },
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

  return (
    <>
      <PageHeader
        title="Overview"
        description={`${formatDate(today)} · ${countOf(accounts.length, 'account')}`}
      />
      <StatTiles
        items={[
          {
            label: 'Yearly revenue',
            value: formatShortMoney(revenue),
            detail: `${growth < 0 ? '−' : '+'}${Math.abs(growth * 100).toFixed(1)}% vs. ${monthName(lastMonth)}`,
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
          <ActivityList events={news.slice(0, 4)} />
        </Panel>
      </div>
      <Panel
        title="Renewals at risk"
        extra={`${formatShortMoney(totalRevenue(renewals))} a year`}
        flush
      >
        <Table
          label="Renewals at risk"
          columns={columns}
          data={renewals}
          rowKey={({ id }) => id}
          empty="No contract is due for renewal"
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

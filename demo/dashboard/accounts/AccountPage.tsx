import { useQueries } from '@tanstack/react-query';
import { useState } from 'react';
import {
  Badge,
  Banner,
  Button,
  DescriptionList,
  PageHeader,
  Panel,
  ProgressBar,
  Skeleton,
  Tabs,
} from 'cledger';
import { accountQuery } from '../data/accounts';
import { eventsQuery } from '../data/auditLog';
import { invoicesQuery } from '../data/billing';
import { ticketsQuery } from '../data/tickets';
import type { AuditEvent } from '../audit/events';
import { ActivityList } from '../audit/ActivityList';
import { daysOverdue, totalAmount, type Invoice } from '../billing/invoices';
import { InvoiceTable } from '../billing/InvoiceTable';
import { hrefOf, replaceAddress } from '../screens';
import { daysBetween, formatDate, today } from '../shared/dates';
import {
  countOf,
  formatCount,
  formatMillions,
  formatMoney,
  formatStorage,
} from '../shared/format';
import { LoadFailed, stateOf } from '../shared/loading';
import type { Ticket } from '../support/tickets';
import { TicketTable } from '../support/TicketTable';
import type { Member } from '../users/members';
import { callQuota, overage, storageQuota } from '../usage/usage';
import { statusColors, yearlyRevenue, type Account } from './accounts';
import { ChangePlanModal } from './ChangePlanModal';
import { DeleteAccountDialog } from './DeleteAccountDialog';
import { useAccountChange } from './useAccountChange';

const tabs = ['invoices', 'tickets', 'activity'] as const;

/** Everything about one account. */
export function AccountPage(props: {
  accountId: string;
  tab?: string;
  user: Member;
}) {
  const { accountId, tab, user } = props;
  const queries = useQueries({
    queries: [
      accountQuery(accountId),
      invoicesQuery(accountId),
      ticketsQuery(accountId),
      eventsQuery(accountId),
    ],
  });
  const { failed } = stateOf(queries);
  const [
    { data: account },
    { data: invoices },
    { data: tickets },
    { data: events },
  ] = queries;

  if (failed.length > 0)
    return <LoadFailed title={accountId} failed={failed} />;
  // All at once, as banners that come later would push the rest down.
  if (!account || !invoices || !tickets || !events) {
    return <LoadingAccount id={accountId} />;
  }
  return (
    <LoadedAccount
      account={account}
      invoices={invoices}
      tickets={tickets}
      events={events}
      tab={tab}
      user={user}
    />
  );
}

function LoadedAccount(props: {
  account: Account;
  invoices: Invoice[];
  tickets: Ticket[];
  events: AuditEvent[];
  tab?: string;
  user: Member;
}) {
  const { account, invoices, tickets, events, tab, user } = props;
  const [dialog, setDialog] = useState<'plan' | 'delete' | null>(null);
  const closeDialog = () => setDialog(null);

  const change = useAccountChange();
  const running = change.isPending ? change.variables.type : null;
  /** What the buttons that change the account at once have in common. */
  const buttonFor = (type: 'suspend' | 'reactivate' | 'renew') => ({
    disabled: running !== null,
    loading: running === type,
    onClick: () => change.mutate({ type, accountIds: [account.id] }),
  });

  const overdue = invoices.filter((invoice) => daysOverdue(invoice) > 0);

  return (
    <>
      <PageHeader
        title={account.name}
        description={account.about}
        actions={
          <>
            <Button variant="destructive" onClick={() => setDialog('delete')}>
              Delete account
            </Button>
            {account.status !== 'Suspended' && (
              <Button {...buttonFor('suspend')}>Suspend</Button>
            )}
            <Button onClick={() => setDialog('plan')}>Change plan</Button>
            {account.status === 'Suspended' && (
              <Button variant="primary" {...buttonFor('reactivate')}>
                Reactivate
              </Button>
            )}
            {account.status === 'Renewal due' && (
              <Button variant="primary" {...buttonFor('renew')}>
                Renew contract
              </Button>
            )}
          </>
        }
      />
      {account.status === 'Suspended' && (
        <Banner
          status="error"
          title="This account is suspended"
          description="Its people can’t sign in, and it isn’t part of the revenue."
        />
      )}
      {account.status === 'Renewal due' && (
        <Banner
          status="warning"
          title={`The contract ends in ${countOf(daysBetween(today, account.renews), 'day')}`}
          description={`${countOf(account.seats, 'seat')} and ${formatMoney(yearlyRevenue(account))} a year.`}
        />
      )}
      {overdue.length > 0 && (
        <Banner
          status="warning"
          title={`${formatMoney(totalAmount(overdue))} is overdue`}
          description={`${countOf(overdue.length, 'unpaid invoice')}, the oldest by ${countOf(Math.max(...overdue.map(daysOverdue)), 'day')}.`}
        />
      )}

      <div className="halves">
        <Panel title="Contract">
          <DescriptionList
            items={[
              { label: 'ID', value: account.id, mono: true },
              {
                label: 'Status',
                value: (
                  <Badge status={statusColors[account.status]}>
                    {account.status}
                  </Badge>
                ),
              },
              { label: 'Plan', value: account.plan },
              { label: 'Seats', value: formatCount(account.seats), mono: true },
              {
                label: 'Yearly revenue',
                value: formatMoney(yearlyRevenue(account)),
                mono: true,
              },
              { label: 'Pays by', value: account.paymentMethod },
              {
                label: 'Customer since',
                value: formatDate(account.since),
                mono: true,
              },
              {
                label: 'Renews',
                value: formatDate(account.renews),
                mono: true,
              },
            ]}
          />
        </Panel>
        <div className="stack">
          <Panel title="People">
            <DescriptionList
              items={[
                { label: 'Contact', value: account.contact },
                { label: 'Location', value: account.location },
                { label: 'Owner at Meridian', value: account.owner },
              ]}
            />
          </Panel>
          <Panel title="Usage in August">
            <div className="quotas">
              <Quota
                name="API calls"
                used={account.apiCalls}
                quota={callQuota(account)}
                format={formatMillions}
              />
              <Quota
                name="Storage"
                used={account.storage}
                quota={storageQuota(account)}
                format={formatStorage}
              />
              {overage(account) > 0 && (
                <p className="urgent">
                  {formatMoney(overage(account))} for calls above the quota
                </p>
              )}
            </div>
          </Panel>
        </div>
      </div>

      <Panel>
        <Tabs
          label={account.name}
          value={tabs.find((id) => id === tab) ?? 'invoices'}
          // In the address, so that closing a ticket leads back to its tab.
          onChange={(next) =>
            replaceAddress(hrefOf('accounts', `${account.id}/${next}`))
          }
          items={[
            {
              value: 'invoices',
              label: `Invoices (${invoices.length})`,
              content: (
                <InvoiceTable
                  invoices={invoices}
                  user={user}
                  showAccount={false}
                />
              ),
            },
            {
              value: 'tickets',
              label: `Tickets (${tickets.length})`,
              content: <TicketTable tickets={tickets} user={user} />,
            },
            {
              value: 'activity',
              label: `Activity (${events.length})`,
              content:
                events.length > 0 ? (
                  <ActivityList events={events} />
                ) : (
                  <p>Nothing since 24 Aug 2026.</p>
                ),
            },
          ]}
        />
      </Panel>

      {dialog === 'plan' && (
        <ChangePlanModal accounts={[account]} onClose={closeDialog} />
      )}
      {dialog === 'delete' && (
        <DeleteAccountDialog account={account} onClose={closeDialog} />
      )}
    </>
  );
}

function LoadingAccount({ id }: { id: string }) {
  const loadingItems = (labels: string[]) =>
    labels.map((label, index) => ({
      label,
      value: <Skeleton width={index % 2 === 0 ? 120 : 88} />,
    }));
  return (
    <>
      <PageHeader title={id} description="Loading…" />
      <div className="halves" aria-busy="true">
        <Panel title="Contract">
          <DescriptionList
            items={loadingItems([
              'ID',
              'Status',
              'Plan',
              'Seats',
              'Yearly revenue',
              'Pays by',
              'Customer since',
              'Renews',
            ])}
          />
        </Panel>
        <Panel title="People">
          <DescriptionList
            items={loadingItems(['Contact', 'Location', 'Owner at Meridian'])}
          />
        </Panel>
      </div>
    </>
  );
}

function Quota(props: {
  name: string;
  used: number;
  quota: number;
  format: (amount: number) => string;
}) {
  const { name, used, quota, format } = props;
  return (
    <div>
      <div className="quota-name">
        <span>{name}</span>
        <span className="mono">
          {format(used)} of {format(quota)}
        </span>
      </div>
      <ProgressBar label={name} value={used} max={quota} />
    </div>
  );
}

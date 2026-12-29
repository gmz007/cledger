import { useState } from 'react';
import {
  Badge,
  Banner,
  Button,
  DescriptionList,
  PageHeader,
  Panel,
  ProgressBar,
  Tabs,
} from 'cledger';
import { ActivityList } from '../audit/ActivityList';
import { daysOverdue, totalAmount } from '../billing/invoices';
import { InvoiceTable } from '../billing/InvoiceTable';
import { hrefOf, openScreen, replaceAddress } from '../screens';
import { daysBetween, formatDate, today } from '../shared/dates';
import {
  countOf,
  formatCount,
  formatMillions,
  formatMoney,
  formatStorage,
} from '../shared/format';
import { TicketTable } from '../support/TicketTable';
import { callQuota, overage, storageQuota } from '../usage/usage';
import type { Workspace } from '../workspace';
import { statusColors, yearlyRevenue, type Account } from './accounts';
import { ChangePlanModal } from './ChangePlanModal';
import { DeleteAccountDialog } from './DeleteAccountDialog';
import { useAccountActions } from './useAccountActions';

const tabs = ['invoices', 'tickets', 'activity'] as const;

/** Everything about one account. */
export function AccountPage(props: {
  account: Account;
  tab?: string;
  workspace: Workspace;
}) {
  const { account, tab, workspace } = props;
  const actions = useAccountActions(workspace);
  const [dialog, setDialog] = useState<'plan' | 'delete' | null>(null);
  const closeDialog = () => setDialog(null);

  const isTheirs = (record: { accountId?: string }) =>
    record.accountId === account.id;
  const invoices = workspace.invoices.filter(isTheirs);
  const tickets = workspace.tickets.filter(isTheirs);
  const events = workspace.events.filter(isTheirs);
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
              <Button onClick={() => actions.suspend([account])}>
                Suspend
              </Button>
            )}
            <Button onClick={() => setDialog('plan')}>Change plan</Button>
            {account.status === 'Suspended' && (
              <Button
                variant="primary"
                onClick={() => actions.reactivate(account)}
              >
                Reactivate
              </Button>
            )}
            {account.status === 'Renewal due' && (
              <Button variant="primary" onClick={() => actions.renew(account)}>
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
                  user={workspace.user}
                  showAccount={false}
                />
              ),
            },
            {
              value: 'tickets',
              label: `Tickets (${tickets.length})`,
              content: <TicketTable tickets={tickets} user={workspace.user} />,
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
        <ChangePlanModal
          accounts={[account]}
          onClose={closeDialog}
          onChange={(plan) => {
            actions.changePlan([account], plan);
            closeDialog();
          }}
        />
      )}
      {dialog === 'delete' && (
        <DeleteAccountDialog
          account={account}
          tickets={tickets}
          onClose={closeDialog}
          onDelete={() => {
            openScreen('accounts');
            actions.remove(account);
          }}
        />
      )}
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

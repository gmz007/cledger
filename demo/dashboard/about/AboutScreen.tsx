import { useState } from 'react';
import { PageHeader, Panel, RadioGroup, Table } from 'cledger';
import { getAccounts } from '../api/accounts';
import { getMembers } from '../api/members';
import { useLoad } from '../../shared/useLoad';
import {
  getConnection,
  setConnection,
  type Connection,
} from '../../shared/connection';
import { planNames, plans, totalSeats } from '../accounts/accounts';
import { hrefOf } from '../screens';
import { formatCount, formatMoney } from '../../shared/format';
import { LoadingTiles } from '../../shared/loading';
import { overagePrice } from '../usage/usage';

const connectionOptions = [
  {
    value: 'normal',
    label: 'As usual',
    help: 'Loading and saving take about half a second.',
  },
  {
    value: 'slow',
    label: 'Slowly',
    help: 'Everything takes three seconds, to see screens load.',
  },
  {
    value: 'failing',
    label: 'Not at all',
    help: 'Everything fails, to see how errors look.',
  },
] as const;

/** The story behind the example, and a tour of it. */
export function AboutScreen() {
  const { data, isLoading } = useLoad(() =>
    Promise.all([getAccounts(), getMembers()]),
  );
  const [accounts, members] = data ?? [];
  const [connection, chooseConnection] = useState<Connection>(getConnection);

  return (
    <>
      <PageHeader
        title="About Meridian"
        description="The company behind this example. It isn’t real, and neither are its customers."
      />
      <LoadingTiles
        isLoading={isLoading}
        items={[
          { label: 'Customers', value: accounts?.length ?? '—' },
          {
            label: 'Seats',
            value: accounts ? formatCount(totalSeats(accounts)) : '—',
          },
          { label: 'People', value: members?.length ?? '—' },
          { label: 'First customer', value: '2017' },
        ]}
      />
      <div className="halves">
        <Panel title="What it does">
          <div className="prose">
            <p>
              Meridian makes an inspection app for people who work out in the
              field. An inspector opens a checklist on a phone, takes readings
              and photos, and signs it off, with or without a signal. The office
              sees what was checked, what failed and what is due next.
            </p>
            <p>
              Freight companies check trucks with it, hospitals check beds and
              pumps, and councils check playgrounds. Sensors can add readings of
              their own, such as the temperature of a cold room.
            </p>
            <p>
              This is the app that Meridian’s own staff use to look after those
              customers.
            </p>
          </div>
        </Panel>
        <Panel title="How it started">
          <div className="prose">
            <p>
              Alice Whitfield inspected bridges in the west of Ireland. In the
              winter of 2016, a wet notebook cost a month of readings. Rasheed
              Adeyemi, a friend who wrote software, built a replacement that
              didn’t mind the rain.
            </p>
            <p>
              The county turned it down. Millbrook Dairy, which checks its cold
              stores twice a day, signed up on 1 February 2017, and is still a
              customer. Meridian’s financial year has started in February ever
              since.
            </p>
            <p>
              Today the company has offices in Dublin, Boston and Singapore, and
              its largest customer has a seat for every truck driver.
            </p>
          </div>
        </Panel>
      </div>
      <Panel
        title="How it earns money"
        extra="Per seat and month, invoiced every three months"
        flush
      >
        <Table
          label="Plans"
          columns={[
            { key: 'plan', title: 'Plan', width: 116 },
            {
              key: 'price',
              title: 'Seat',
              mono: true,
              width: 80,
              render: ({ price }) => formatMoney(price),
            },
            {
              key: 'apiCalls',
              title: 'API calls',
              mono: true,
              width: 108,
              render: ({ apiCalls }) => formatCount(apiCalls),
            },
            {
              key: 'storage',
              title: 'Storage',
              mono: true,
              width: 92,
              render: ({ storage }) => `${storage} GB`,
            },
            { key: 'adds', title: 'What it adds', width: '44%' },
            { key: 'customers', title: 'Customers', mono: true, width: 108 },
          ]}
          data={planNames.map((plan) => ({
            plan,
            ...plans[plan],
            customers: accounts?.filter((account) => account.plan === plan)
              .length,
          }))}
          rowKey={({ plan }) => plan}
        />
        <p className="table-note">
          Calls above the quota cost ${overagePrice.toFixed(2)} for each{' '}
          {formatCount(1000)}.
        </p>
      </Panel>
      <div className="halves">
        <Panel title="What is going on" extra="Monday, 31 Aug 2026">
          <ul className="prose">
            <li>
              <a href={hrefOf('accounts', 'ACC-4471')}>Halliwell Freight</a>,
              the largest customer, renews in 12 days, and its finance team
              can’t use single sign-on.
            </li>
            <li>
              <a href={hrefOf('accounts', 'ACC-3877')}>Ardent Health Systems</a>{' '}
              wants a security gap closed before it renews. Nobody has picked up
              the ticket.
            </li>
            <li>
              <a href={hrefOf('accounts', 'ACC-3402')}>Waypoint Insurance</a>{' '}
              hasn’t paid two invoices and was suspended this morning.
            </li>
            <li>
              <a href={hrefOf('accounts', 'ACC-3298')}>
                Linden Pharmaceuticals
              </a>{' '}
              has gone over its quota since it added cold-room sensors. See who
              else has in <a href={hrefOf('usage')}>Usage</a>.
            </li>
            <li>
              <a href={hrefOf('accounts', 'ACC-4690')}>Ridgeway Ports</a> signed
              on Friday and is just starting.
            </li>
          </ul>
        </Panel>
        <Panel title="Things to try">
          <ul className="prose">
            <li>
              Renew Halliwell Freight, then see it leave the{' '}
              <a href={hrefOf('overview')}>renewals at risk</a>.
            </li>
            <li>
              Record a payment in <a href={hrefOf('billing')}>Billing</a>, and
              watch the overdue amount fall.
            </li>
            <li>
              Move{' '}
              <a href={hrefOf('accounts', 'ACC-3102')}>Vandermere Retail</a> to
              Enterprise, and see its quota and revenue grow.
            </li>
            <li>
              Run billing, and send{' '}
              <a href={hrefOf('accounts', 'ACC-3139')}>Brightwater Utilities</a>{' '}
              the right invoice for the one that was credited.
            </li>
            <li>
              <a href={hrefOf('billing', 'new')}>Write an invoice</a> and send
              it, then open the customer’s page to ask a question and pay.
            </li>
            <li>
              Create an API key in the{' '}
              <a href={hrefOf('settings', 'integrations')}>settings</a>, or send
              the deliveries again that failed this morning.
            </li>
            <li>
              Find everything you did in the{' '}
              <a href={hrefOf('audit')}>audit log</a>.
            </li>
            <li>
              Sign out, and come back as s.nakamura@meridian.example, who can’t
              open Billing until you change what the role Support opens in{' '}
              <a href={hrefOf('users')}>Users & roles</a>.
            </li>
            <li>
              See the pages nobody wants:{' '}
              <a href={hrefOf('accounts', 'ACC-9911')}>a missing account</a> and{' '}
              <a href="#/session-expired">an expired session</a>.
            </li>
          </ul>
        </Panel>
      </div>
      <Panel title="Loading and saving">
        <div className="stack">
          <p>
            The records are part of this page, so nothing leaves your browser.
            Choose how loading and saving go.
          </p>
          <RadioGroup
            aria-label="How loading and saving go"
            options={connectionOptions}
            value={connection}
            onChange={(next) => {
              setConnection(next);
              chooseConnection(next);
            }}
          />
        </div>
      </Panel>
    </>
  );
}

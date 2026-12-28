import { useState } from 'react';
import { Banner, Button, ConfirmDialog, Drawer, useToast } from 'cledger';
import { plans } from '../accounts/accounts';
import type { EventCode } from '../audit/events';
import { hrefOf } from '../screens';
import { addMonths, formatDate } from '../shared/dates';
import { Facts } from '../shared/Facts';
import { countOf, formatCount, formatMoney } from '../shared/format';
import type { Workspace } from '../workspace';
import { daysOverdue, type Invoice } from './invoices';
import { InvoiceStatus } from './InvoiceTable';

export function InvoiceDrawer(props: {
  invoice: Invoice;
  workspace: Workspace;
  onClose: () => void;
}) {
  const { invoice, workspace, onClose } = props;
  const { accounts, setInvoices, logEvent } = workspace;
  const [crediting, setCrediting] = useState(false);
  const toast = useToast();

  const account = accounts.find(({ id }) => id === invoice.accountId);
  const late = daysOverdue(invoice);

  function record(event: EventCode, done: string, status = invoice.status) {
    setInvoices((all) =>
      all.map((other) =>
        other.id === invoice.id ? { ...other, status } : other,
      ),
    );
    logEvent(event, `${invoice.id}, ${invoice.billedTo}`, {
      accountId: invoice.accountId,
    });
    onClose();
    toast.show({ status: 'success', title: `${invoice.id} ${done}` });
  }

  return (
    <Drawer
      open
      onClose={onClose}
      description={invoice.id}
      title={invoice.billedTo}
      footer={
        invoice.status === 'Open' ? (
          <>
            <Button onClick={() => setCrediting(true)}>Credit</Button>
            <Button
              onClick={() => record('invoice.remind', 'sent as a reminder')}
            >
              Send reminder
            </Button>
            <Button
              variant="primary"
              onClick={() => record('invoice.pay', 'marked as paid', 'Paid')}
            >
              Record payment
            </Button>
          </>
        ) : (
          <Button onClick={onClose}>Close</Button>
        )
      }
    >
      <div className="stack">
        {late > 0 && (
          <Banner
            status="error"
            title={`Payment is ${countOf(late, 'day')} late`}
          />
        )}
        <Facts
          items={[
            { name: 'Status', value: <InvoiceStatus invoice={invoice} /> },
            {
              name: 'Account',
              value: account ? (
                <a href={hrefOf('accounts', account.id)}>{account.id}</a>
              ) : (
                'Deleted'
              ),
            },
            { name: 'Issued', value: formatDate(invoice.issued), mono: true },
            { name: 'Due', value: formatDate(invoice.due), mono: true },
            { name: 'Pays by', value: invoice.paymentMethod },
            {
              name: 'For',
              value: `${formatDate(invoice.issued)} to ${formatDate(addMonths(invoice.issued, 3))}`,
            },
          ]}
        />
        <dl className="invoice-lines">
          <div>
            <dt>Seats on {invoice.plan}</dt>
            <dd>{formatCount(invoice.seats)}</dd>
          </div>
          <div>
            <dt>Price per seat and month</dt>
            <dd>× {formatMoney(plans[invoice.plan].price)}</dd>
          </div>
          <div>
            <dt>Months</dt>
            <dd>× 3</dd>
          </div>
          <div>
            <dt>Total</dt>
            <dd>{formatMoney(invoice.amount)}</dd>
          </div>
        </dl>
      </div>
      <ConfirmDialog
        open={crediting}
        onClose={() => setCrediting(false)}
        onConfirm={() => record('invoice.credit', 'credited', 'Credited')}
        title="Credit invoice"
        description={`${invoice.id} · ${invoice.billedTo}`}
        warning={{
          title: `${formatMoney(invoice.amount)} will not be collected`,
          description: 'The customer gets a credit note for the whole amount.',
        }}
        confirmLabel="Credit invoice"
      />
    </Drawer>
  );
}

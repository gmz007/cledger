import { useState } from 'react';
import {
  Banner,
  Button,
  ConfirmDialog,
  DescriptionList,
  Drawer,
  useToast,
} from 'cledger';
import { plans } from '../accounts/accounts';
import { updateInvoice } from '../api/billing';
import { useChange } from '../../shared/useChange';
import { hrefOf } from '../screens';
import { addDays, addMonths, formatDate } from '../shared/dates';
import { countOf, formatCount, formatMoney } from '../shared/format';
import { canOpen, type Member } from '../users/members';
import { daysOverdue, type Invoice, type InvoiceAction } from './invoices';
import { InvoiceStatus } from './InvoiceTable';

const doneTexts: Record<InvoiceAction, string> = {
  pay: 'marked as paid',
  remind: 'sent as a reminder',
  credit: 'credited',
};

export function InvoiceDrawer(props: {
  user: Member;
  invoice: Invoice;
  /** Whether its account is still there. */
  hasAccount: boolean;
  onClose: () => void;
}) {
  const { invoice, onClose } = props;
  const [crediting, setCrediting] = useState(false);
  const toast = useToast();

  const update = useChange(updateInvoice, (_, { id, action }) =>
    toast.show({ status: 'success', title: `${id} ${doneTexts[action]}` }),
  );
  const running = update.input?.action;

  const late = daysOverdue(invoice);
  const lastDay = addDays(addMonths(invoice.periodStart, 3), -1);

  const start = (action: InvoiceAction) =>
    update.run({ id: invoice.id, action }, { onSuccess: onClose });

  return (
    <Drawer
      open
      onClose={onClose}
      description={invoice.id}
      title={invoice.billedTo}
      footer={
        invoice.status === 'Open' ? (
          <>
            <Button
              disabled={update.isSaving}
              onClick={() => setCrediting(true)}
            >
              Credit
            </Button>
            <Button
              disabled={update.isSaving}
              loading={running === 'remind'}
              onClick={() => start('remind')}
            >
              Send reminder
            </Button>
            <Button
              variant="primary"
              disabled={update.isSaving}
              loading={running === 'pay'}
              onClick={() => start('pay')}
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
        <DescriptionList
          items={[
            { label: 'Status', value: <InvoiceStatus invoice={invoice} /> },
            {
              label: 'Account',
              value: <AccountLink {...props} />,
            },
            { label: 'Issued', value: formatDate(invoice.issued), mono: true },
            { label: 'Due', value: formatDate(invoice.due), mono: true },
            { label: 'Pays by', value: invoice.paymentMethod },
            {
              label: 'For',
              value: `${formatDate(invoice.periodStart)} to ${formatDate(lastDay)}`,
            },
          ]}
        />
        <DescriptionList
          layout="rows"
          items={[
            {
              label: `Seats on ${invoice.plan}`,
              value: formatCount(invoice.seats),
              mono: true,
            },
            {
              label: 'Price per seat and month',
              value: `× ${formatMoney(plans[invoice.plan].price)}`,
              mono: true,
            },
            { label: 'Months', value: '× 3', mono: true },
            {
              label: 'Total',
              value: formatMoney(invoice.amount),
              mono: true,
              total: true,
            },
          ]}
        />
      </div>
      <ConfirmDialog
        open={crediting}
        onClose={() => setCrediting(false)}
        onConfirm={() => start('credit')}
        confirmLoading={running === 'credit'}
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

function AccountLink(props: {
  user: Member;
  invoice: Invoice;
  hasAccount: boolean;
}) {
  const { user, invoice, hasAccount } = props;
  if (!hasAccount) return 'Deleted';
  if (!canOpen(user, 'accounts')) return invoice.accountId;
  return (
    <a href={hrefOf('accounts', invoice.accountId)}>{invoice.accountId}</a>
  );
}

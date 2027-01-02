import { useState } from 'react';
import {
  Banner,
  Button,
  ConfirmDialog,
  DescriptionList,
  Drawer,
  Tabs,
  Tooltip,
  useToast,
  type DescriptionListItem,
} from 'cledger';
import { plans } from '../accounts/accounts';
import { updateInvoice } from '../api/billing';
import { deleteDraft } from '../api/writtenInvoices';
import { useChange } from '../../shared/useChange';
import { customerHref, hrefOf, openScreen } from '../screens';
import { addDays, addMonths, formatDate, formatTime } from '../../shared/dates';
import { countOf, formatCount, formatMoney } from '../../shared/format';
import { canOpen, type Member } from '../users/members';
import {
  canEdit,
  daysOverdue,
  isIssued,
  type Invoice,
  type InvoiceAction,
  type PlanInvoice,
} from './invoices';
import { InvoiceActivity } from './InvoiceActivity';
import { PaperLines } from './InvoicePaper';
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
  const { user, invoice, onClose } = props;
  const { id } = invoice;
  const [confirming, setConfirming] = useState<'credit' | 'delete' | null>(
    null,
  );
  const toast = useToast();

  const update = useChange(updateInvoice, (_, { action }) =>
    toast.show({ status: 'success', title: `${id} ${doneTexts[action]}` }),
  );
  const remove = useChange(
    async () => {
      await deleteDraft(id);
      // Closes this before the list finds that the draft is gone.
      onClose();
    },
    () => toast.show({ title: `${id} deleted` }),
  );
  const running = update.input?.action;
  const start = (action: InvoiceAction) =>
    update.run({ id, action }, { onSuccess: onClose });

  const editButton = canEdit(invoice) && (
    <Button
      disabled={update.isSaving}
      onClick={() => openScreen('billing', `${id}/edit`)}
    >
      Edit
    </Button>
  );

  function renderFooter() {
    if (!isIssued(invoice)) {
      return (
        <>
          <Button variant="destructive" onClick={() => setConfirming('delete')}>
            Delete draft
          </Button>
          {editButton}
          <Button
            variant="primary"
            onClick={() => openScreen('billing', `${id}/send`)}
          >
            {invoice.status === 'Scheduled' ? 'Change sending' : 'Send'}
          </Button>
        </>
      );
    }
    if (invoice.status !== 'Open') {
      return <Button onClick={onClose}>Close</Button>;
    }
    return (
      <>
        <Button
          disabled={update.isSaving}
          onClick={() => setConfirming('credit')}
        >
          Credit
        </Button>
        {editButton}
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
    );
  }

  return (
    <Drawer
      open
      onClose={onClose}
      description={id}
      title={invoice.billedTo}
      footer={renderFooter()}
    >
      <Tabs
        label="Invoice"
        items={[
          {
            value: 'detail',
            label: 'Detail',
            content: <Detail {...props} />,
          },
          {
            value: 'activity',
            label: 'Activity',
            content: <InvoiceActivity user={user} invoice={invoice} />,
          },
        ]}
      />
      <ConfirmDialog
        open={confirming === 'credit'}
        onClose={() => setConfirming(null)}
        onConfirm={() => start('credit')}
        confirmLoading={running === 'credit'}
        title="Credit invoice"
        description={`${id} · ${invoice.billedTo}`}
        warning={{
          title: `${formatMoney(invoice.amount)} will not be collected`,
          description: 'The customer gets a credit note for the whole amount.',
        }}
        confirmLabel="Credit invoice"
      />
      <ConfirmDialog
        open={confirming === 'delete'}
        onClose={() => setConfirming(null)}
        onConfirm={() => remove.run()}
        confirmLoading={remove.isSaving}
        title="Delete draft"
        description={`${id} · ${invoice.billedTo}`}
        warning={{
          title: 'The draft will be gone for good',
          description: 'The customer never got it.',
        }}
        confirmLabel="Delete draft"
      />
    </Drawer>
  );
}

function Detail(props: {
  user: Member;
  invoice: Invoice;
  hasAccount: boolean;
}) {
  const { invoice } = props;
  const { status, transferAt, payment } = invoice;
  const late = daysOverdue(invoice);
  return (
    <div className="stack">
      {late > 0 && (
        <Banner
          status="error"
          title={`Payment is ${countOf(late, 'day')} late`}
        />
      )}
      {status === 'Open' && transferAt && (
        <Banner
          title="A bank transfer is on its way"
          description={`The customer said so on ${formatTime(transferAt)}. Record the payment once it arrives.`}
        />
      )}
      <DescriptionList
        items={[
          { label: 'Status', value: <InvoiceStatus invoice={invoice} /> },
          {
            label: 'Account',
            value: <AccountLink {...props} />,
            mono: props.hasAccount,
          },
          { label: 'Issued', value: formatDate(invoice.issued), mono: true },
          { label: 'Due', value: formatDate(invoice.due), mono: true },
          payment
            ? { label: 'Paid with', value: payment.method }
            : { label: 'Pays by', value: invoice.paymentMethod },
          ...(invoice.kind === 'plan'
            ? [{ label: 'For', value: periodOf(invoice), mono: true }]
            : [
                { label: 'Their reference', value: invoice.reference },
                ...(invoice.sendAt
                  ? [
                      {
                        label: 'Goes out',
                        value: formatTime(invoice.sendAt),
                        mono: true,
                      },
                    ]
                  : []),
                {
                  label: 'Reminder',
                  value: invoice.remindsBefore && '5 days before it’s due',
                },
              ]),
          ...(isIssued(invoice)
            ? [
                {
                  label: 'Customer’s page',
                  value: <CustomerPageLink invoice={invoice} />,
                },
              ]
            : []),
        ]}
      />
      {invoice.kind === 'work' ? (
        <PaperLines items={invoice.items} totalLabel="Total" showsPrices />
      ) : (
        <DescriptionList
          layout="rows"
          items={[
            ...linesOf(invoice),
            {
              label: 'Total',
              value: formatMoney(invoice.amount),
              mono: true,
              total: true,
            },
          ]}
        />
      )}
    </div>
  );
}

function CustomerPageLink({ invoice: { id, openedAt } }: { invoice: Invoice }) {
  return (
    <Tooltip
      content={
        openedAt
          ? `First opened ${formatTime(openedAt)}`
          : 'See what the customer sees'
      }
    >
      <a href={customerHref(id)}>{openedAt ? 'Opened' : 'Not opened yet'}</a>
    </Tooltip>
  );
}

function periodOf({ periodStart }: PlanInvoice) {
  const lastDay = addDays(addMonths(periodStart, 3), -1);
  return `${formatDate(periodStart)} to ${formatDate(lastDay)}`;
}

/** How the total comes about. */
function linesOf(invoice: PlanInvoice): DescriptionListItem[] {
  return [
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
  ];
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

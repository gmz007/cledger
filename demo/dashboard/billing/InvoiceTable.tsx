import { Badge, Table, type TableColumn, type TableProps } from 'cledger';
import { hrefOf } from '../screens';
import { formatDate } from '../../shared/dates';
import { formatMoney } from '../../shared/format';
import { canOpen, type Member } from '../users/members';
import { daysOverdue, invoiceOrders, statusOf, type Invoice } from './invoices';

const statusColors = {
  Draft: 'draft',
  Scheduled: 'draft',
  Open: 'info',
  Overdue: 'error',
  Paid: 'success',
  Credited: 'neutral',
} as const;

/** The status in colour, with how late the payment is. */
export function InvoiceStatus({ invoice }: { invoice: Invoice }) {
  const status = statusOf(invoice);
  return (
    <Badge status={statusColors[status]}>
      {status}
      {status === 'Overdue' && ` ${daysOverdue(invoice)}d`}
    </Badge>
  );
}

/** The invoices of one account, or one page of all of them. */
export function InvoiceTable(
  props: Omit<TableProps<Invoice>, 'label' | 'columns' | 'rowKey'> & {
    user: Member;
    showAccount?: boolean;
  },
) {
  const { user, showAccount = true, ...table } = props;

  const accountColumn: TableColumn<Invoice> = {
    key: 'billedTo',
    title: 'Account',
    width: '28%',
    compare: invoiceOrders.billedTo,
  };
  const columns: TableColumn<Invoice>[] = [
    {
      key: 'id',
      title: 'Invoice',
      mono: true,
      width: 124,
      href: ({ id }) =>
        canOpen(user, 'billing') ? hrefOf('billing', id) : undefined,
    },
    ...(showAccount ? [accountColumn] : []),
    {
      key: 'issued',
      title: 'Issued',
      mono: true,
      render: ({ issued }) => formatDate(issued),
      compare: invoiceOrders.issued,
    },
    {
      key: 'due',
      title: 'Due',
      mono: true,
      render: ({ due }) => formatDate(due),
      compare: invoiceOrders.due,
    },
    {
      key: 'amount',
      title: 'Amount',
      mono: true,
      render: ({ amount }) => formatMoney(amount),
      compare: invoiceOrders.amount,
    },
    {
      key: 'status',
      title: 'Status',
      width: 144,
      render: (invoice) => <InvoiceStatus invoice={invoice} />,
    },
  ];

  return (
    <Table
      label="Invoices"
      columns={columns}
      rowKey={({ id }) => id}
      pageSize={10}
      empty="No invoices yet. They appear here once they are issued."
      {...table}
    />
  );
}

import type { ReactNode } from 'react';
import { Badge, Table, type TableColumn } from 'cledger';
import { hrefOf } from '../screens';
import { formatDate } from '../shared/dates';
import { formatMoney } from '../shared/format';
import { canOpen, type Member } from '../users/members';
import { daysOverdue, statusOf, type Invoice } from './invoices';

const statusColors = {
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

/** The invoices of one account, or of all. */
export function InvoiceTable(props: {
  invoices: Invoice[];
  user: Member;
  showAccount?: boolean;
  page?: number;
  onPageChange?: (page: number) => void;
  empty?: ReactNode;
}) {
  const { invoices, user, showAccount = true, ...table } = props;

  const accountColumn: TableColumn<Invoice> = {
    key: 'billedTo',
    title: 'Account',
    width: '28%',
    compare: (a, b) => a.billedTo.localeCompare(b.billedTo),
  };
  const columns: TableColumn<Invoice>[] = [
    {
      key: 'id',
      title: 'Invoice',
      mono: true,
      width: 124,
      render: ({ id }) =>
        canOpen(user, 'billing') ? (
          <a className="record-link" href={hrefOf('billing', id)}>
            {id}
          </a>
        ) : (
          id
        ),
    },
    ...(showAccount ? [accountColumn] : []),
    {
      key: 'issued',
      title: 'Issued',
      mono: true,
      render: ({ issued }) => formatDate(issued),
      compare: (a, b) => a.issued.localeCompare(b.issued),
    },
    {
      key: 'due',
      title: 'Due',
      mono: true,
      render: ({ due }) => formatDate(due),
      compare: (a, b) => a.due.localeCompare(b.due),
    },
    {
      key: 'amount',
      title: 'Amount',
      mono: true,
      render: ({ amount }) => formatMoney(amount),
      compare: (a, b) => a.amount - b.amount,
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
      data={invoices}
      rowKey={({ id }) => id}
      pageSize={10}
      empty="No invoices yet"
      {...table}
    />
  );
}

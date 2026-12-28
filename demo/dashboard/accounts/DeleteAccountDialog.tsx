import { ConfirmDialog } from 'cledger';
import { formatDate } from '../shared/dates';
import { formatCount } from '../shared/format';
import type { Ticket } from '../support/tickets';
import type { Account } from './accounts';

export function DeleteAccountDialog(props: {
  account: Account;
  tickets: Ticket[];
  onClose: () => void;
  onDelete: () => void;
}) {
  const { account, tickets, onClose, onDelete } = props;
  return (
    <ConfirmDialog
      open
      onClose={onClose}
      onConfirm={onDelete}
      title="Delete account"
      description={`${account.id} · ${account.name}`}
      warning={{
        title: 'This cannot be undone',
        description:
          'Invoices are kept for compliance. Everything else is removed immediately.',
      }}
      impact={{
        title: 'Will be deleted',
        items: [
          { label: 'Provisioned seats', value: formatCount(account.seats) },
          {
            label: 'Support tickets',
            value: tickets.filter(({ accountId }) => accountId === account.id)
              .length,
          },
          {
            label: 'Usage history',
            value: `From ${formatDate(account.since)}`,
          },
        ],
      }}
      confirmText={account.name}
      confirmTextLabel="Type the account name to confirm"
      confirmLabel="Delete account"
    />
  );
}

import { ConfirmDialog } from 'cledger';
import { formatCount } from '../format';
import type { Account } from './accounts';

export function DeleteAccountDialog(props: {
  account: Account;
  onClose: () => void;
  onDelete: () => void;
}) {
  const { account, onClose, onDelete } = props;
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
          { label: 'API keys', value: 4 },
          { label: 'Usage history', value: '18 months' },
        ],
      }}
      confirmText={account.name}
      confirmTextLabel="Type the account name to confirm"
      confirmLabel="Delete account"
    />
  );
}

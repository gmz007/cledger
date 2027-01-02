import { ConfirmDialog, Skeleton, useToast } from 'cledger';
import { getTickets } from '../api/tickets';
import { useLoad } from '../../shared/useLoad';
import { deleteAccount } from '../api/accounts';
import { useChange } from '../../shared/useChange';
import { openScreen } from '../screens';
import { formatDate } from '../../shared/dates';
import { formatCount } from '../../shared/format';
import type { Account } from './accounts';

export function DeleteAccountDialog(props: {
  account: Account;
  onClose: () => void;
}) {
  const { account, onClose } = props;
  const toast = useToast();
  const tickets = useLoad(() => getTickets(account.id), [account.id]);
  const remove = useChange(
    async () => {
      await deleteAccount(account.id);
      // Leaves the page of the account before that finds it gone.
      openScreen('accounts');
    },
    () => toast.show({ title: `${account.name} deleted` }),
  );

  return (
    <ConfirmDialog
      open
      onClose={onClose}
      onConfirm={() => remove.run(undefined, { onSuccess: onClose })}
      confirmLoading={remove.isSaving}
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
            value: tickets.isLoading ? (
              <Skeleton width={16} />
            ) : (
              tickets.data?.length
            ),
          },
          {
            label: 'Usage history',
            value: `From ${formatDate(account.since)}`,
          },
        ],
      }}
      textToType={account.name}
      textToTypeLabel="Type the account name to confirm"
      confirmLabel="Delete account"
    />
  );
}

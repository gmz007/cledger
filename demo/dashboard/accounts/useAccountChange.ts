import { useToast } from 'cledger';
import { changeAccounts, undoAccountChange } from '../api/accounts';
import { useChange } from '../../shared/useChange';
import { countOf } from '../shared/format';
import type { AccountChange } from './accounts';

/** Changes accounts, from the list or from the page of one, and offers undo. */
export function useAccountChange() {
  const toast = useToast();
  const undo = useChange(
    undoAccountChange,
    () => toast.show({ title: 'Change undone' }),
    { offersRetry: true },
  );

  return useChange(changeAccounts, ({ accounts, previous }, change) => {
    const [first] = accounts;
    const who =
      accounts.length === 1 && first
        ? first.name
        : countOf(accounts.length, 'account');
    toast.show({
      status: 'success',
      title: `${who} ${doneText(change)}`,
      actions: [{ label: 'Undo', onClick: () => undo.run(previous) }],
    });
  });
}

function doneText(change: AccountChange) {
  switch (change.type) {
    case 'suspend':
      return 'suspended';
    case 'reactivate':
      return 'reactivated';
    case 'renew':
      return 'renewed for a year';
    case 'reassign':
      return `reassigned to ${change.owner}`;
    case 'change-plan':
      return `moved to ${change.plan}`;
  }
}

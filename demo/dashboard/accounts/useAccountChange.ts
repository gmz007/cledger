import { useToast } from 'cledger';
import { changeAccounts, undoAccountChange } from '../api/accounts';
import { useChange } from '../../shared/useChange';
import { formatDate } from '../../shared/dates';
import { today } from '../shared/today';
import { countOf } from '../../shared/format';
import type { Account, AccountChange } from './accounts';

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
      title: `${who} ${doneText(change, previous)}`,
      description: skippedText(change, accounts.length),
      actions: [{ label: 'Undo', onClick: () => undo.run(previous) }],
    });
  });
}

function doneText(change: AccountChange, previous: Partial<Account>[]) {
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
      // Calls off a later move.
      if (previous.every(({ plan }) => plan === change.plan)) {
        return `will stay on ${change.plan}`;
      }
      if (change.startsOn > today) {
        return `will move to ${change.plan} on ${formatDate(change.startsOn)}`;
      }
      return `moved to ${change.plan}`;
  }
}

/** Mentions the chosen accounts that already had the plan. */
function skippedText(change: AccountChange, changed: number) {
  const skipped = change.accountIds.length - changed;
  if (change.type !== 'change-plan' || skipped === 0) return undefined;
  return `${countOf(skipped, 'account')} already on ${change.plan}.`;
}

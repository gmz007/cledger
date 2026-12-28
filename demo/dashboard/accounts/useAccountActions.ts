import { useToast } from 'cledger';
import type { EventCode } from '../audit/events';
import { addMonths } from '../shared/dates';
import { countOf } from '../shared/format';
import type { Workspace } from '../workspace';
import type { Account, Plan } from './accounts';

/** What can be done to accounts, from the list or from the page of one. */
export function useAccountActions(workspace: Workspace) {
  const { setAccounts, setTickets, logEvent } = workspace;
  const toast = useToast();

  /** Changes accounts and offers to undo it. */
  function update(
    changed: Account[],
    change: Partial<Account>,
    event: EventCode,
    done: string,
  ) {
    const ids = changed.map(({ id }) => id);
    setAccounts((all) =>
      all.map((account) =>
        ids.includes(account.id) ? { ...account, ...change } : account,
      ),
    );
    for (const { id, name } of changed)
      logEvent(event, name, { accountId: id });

    function undo() {
      setAccounts((all) =>
        all.map((account) => {
          const before = changed.find(({ id }) => id === account.id);
          return before
            ? { ...account, ...pick(before, Object.keys(change)) }
            : account;
        }),
      );
      for (const { id, name } of changed) {
        logEvent('account.restore', name, { accountId: id });
      }
    }

    toast.show({
      status: 'success',
      title: `${changed.length === 1 ? changed[0]!.name : countOf(changed.length, 'account')} ${done}`,
      actions: [{ label: 'Undo', onClick: undo }],
    });
  }

  return {
    suspend: (accounts: Account[]) =>
      update(accounts, { status: 'Suspended' }, 'account.suspend', 'suspended'),
    reactivate: (account: Account) =>
      update(
        [account],
        { status: 'Active' },
        'account.reactivate',
        'reactivated',
      ),
    reassign: (accounts: Account[], owner: string) =>
      update(accounts, { owner }, 'account.update', `reassigned to ${owner}`),
    changePlan: (accounts: Account[], plan: Plan) =>
      update(accounts, { plan }, 'account.change_plan', `moved to ${plan}`),
    renew: (account: Account) =>
      update(
        [account],
        { status: 'Active', renews: addMonths(account.renews, 12) },
        'account.renew',
        'renewed for a year',
      ),
    remove({ id, name }: Account) {
      // Its invoices are kept.
      setAccounts((all) => all.filter((account) => account.id !== id));
      setTickets((all) => all.filter(({ accountId }) => accountId !== id));
      logEvent('account.delete', name, { accountId: id });
      toast.show({ title: `${name} deleted` });
    },
  };
}

/** Only some fields of an account, so that undo keeps any later changes. */
const pick = (account: Account, fields: string[]): Partial<Account> =>
  Object.fromEntries(
    Object.entries(account).filter(([field]) => fields.includes(field)),
  );

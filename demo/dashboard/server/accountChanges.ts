import type { Account, AccountChange } from '../accounts/accounts';
import type { EventCode } from '../audit/events';
import { addMonths } from '../shared/dates';
import { db, find, logEvent } from './database';

const events: Record<AccountChange['type'], EventCode> = {
  suspend: 'account.suspend',
  reactivate: 'account.reactivate',
  renew: 'account.renew',
  reassign: 'account.update',
  'change-plan': 'account.change_plan',
};

/** The fields that a change gives an account. */
function newFields(account: Account, change: AccountChange): Partial<Account> {
  switch (change.type) {
    case 'suspend':
      return { status: 'Suspended', statusBefore: account.status };
    case 'reactivate':
      return { status: account.statusBefore ?? 'Active' };
    case 'renew':
      return { status: 'Active', renews: addMonths(account.renews, 12) };
    case 'reassign':
      return { owner: change.owner };
    case 'change-plan':
      return { plan: change.plan };
  }
}

export function changeAccounts(change: AccountChange) {
  const before = db.accounts.filter(({ id }) => change.accountIds.includes(id));
  const after = before.map((account) => ({
    ...account,
    ...newFields(account, change),
  }));
  replaceAccounts(after);
  for (const { id, name } of after) {
    logEvent(events[change.type], name, { accountId: id });
  }

  const id = `CHG-${db.accountChanges.length + 1}`;
  const undone = before.map((account) => ({
    id: account.id,
    ...pick(account, newFields(account, change)),
  }));
  db.accountChanges = [...db.accountChanges, { id, before: undone }];
  return { id, accounts: after };
}

export function undoAccountChange(changeId: string) {
  const { before } = find(db.accountChanges, ({ id }) => id === changeId);
  // Some may have been deleted since.
  const restored = db.accounts.flatMap((account) => {
    const fields = before.find(({ id }) => id === account.id);
    return fields ? [{ ...account, ...fields }] : [];
  });
  replaceAccounts(restored);
  for (const { id, name } of restored) {
    logEvent('account.restore', name, { accountId: id });
  }
}

function replaceAccounts(changed: Account[]) {
  db.accounts = db.accounts.map(
    (account) => changed.find(({ id }) => id === account.id) ?? account,
  );
}

/** Only the fields that change, so that undo keeps any later changes. */
const pick = (account: Account, fields: Partial<Account>): Partial<Account> =>
  Object.fromEntries(
    Object.entries(account).filter(([field]) => field in fields),
  );

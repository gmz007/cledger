import { createServer, HttpError, route } from '../../shared/mockServer';
import type { Account, AccountChange, NewAccount } from '../accounts/accounts';
import type { AuditEvent } from '../audit/events';
import type { Session } from '../session/session';
import { addDays, today } from '../shared/dates';
import {
  shortName,
  type Member,
  type MemberChanges,
  type NewMember,
} from '../users/members';
import { changeAccounts, undoAccountChange } from './accountChanges';
import {
  currentUser,
  db,
  find,
  logEvent,
  ofAccount,
  resetDatabase,
} from './database';
import { billingRoutes } from './billing';
import { callsByDay, closedMonths } from './history';
import { integrationRoutes } from './integrations';
import { settingsRoutes } from './settings';
import { supportRoutes } from './support';
import { viewRoutes } from './views';

/** The backend of the example, with everything it can be asked. */
export const server = createServer([
  route('GET', '/session', (): Session => {
    const { workspaceName, singleSignOn, providerName, sessionTimeout } =
      db.settings;
    return {
      user: currentUser(),
      workspace: { workspaceName, singleSignOn, providerName, sessionTimeout },
    };
  }),
  route<{ email: string }>('POST', '/session', ({ body }) => {
    const email = body.email.trim().toLowerCase();
    const member = db.members.find((candidate) => candidate.email === email);
    if (member?.status !== 'Active') {
      throw new HttpError(422, reasonAgainst(member), 'email');
    }
    db.userEmail = email;
    logEvent('auth.sign_in', 'Dashboard');
  }),
  route('DELETE', '/session', () => {
    logEvent('auth.sign_out', 'Dashboard');
    db.userEmail = null;
  }),
  route<{ screen: string }>('POST', '/access-requests', ({ body }) => {
    logEvent('access.request', body.screen);
  }),

  route('GET', '/accounts', () => db.accounts),
  route('GET', '/accounts/:id', ({ id }) =>
    find(db.accounts, (account) => account.id === id),
  ),
  route<NewAccount>('POST', '/accounts', ({ body }) => {
    const account: Account = {
      ...body,
      id: nextAccountId(db.accounts, db.events),
      about: '',
      since: today,
      renews: addDays(today, 365),
      status: 'Onboarding',
      paymentMethod: 'Bank transfer',
      apiCalls: 0,
      storage: 0,
    };
    db.accounts = [account, ...db.accounts];
    logEvent('account.create', account.name, { accountId: account.id });
    return account;
  }),
  route('DELETE', '/accounts/:id', ({ id }) => {
    const { name } = find(db.accounts, (account) => account.id === id);
    // Its invoices are kept.
    db.accounts = db.accounts.filter((account) => account.id !== id);
    db.tickets = db.tickets.filter(({ accountId }) => accountId !== id);
    logEvent('account.delete', name, { accountId: id });
  }),
  route<AccountChange>('POST', '/account-changes', ({ body }) =>
    changeAccounts(body),
  ),
  route('DELETE', '/account-changes/:id', ({ id }) => undoAccountChange(id)),

  route('GET', '/revenue/months', () => closedMonths),
  route('GET', '/usage/days', () => callsByDay(db.accounts)),

  ...billingRoutes,
  ...supportRoutes,

  route('GET', '/members', () => db.members),
  route<NewMember>('POST', '/members', ({ body }) => {
    if (db.members.some(({ email }) => email === body.email)) {
      throw new HttpError(409, 'Someone already uses this address.', 'email');
    }
    const member: Member = {
      ...body,
      office: '',
      lastActive: null,
      status: 'Invited',
    };
    db.members = [member, ...db.members];
    logEvent('member.invite', shortName(member));
  }),
  route<MemberChanges>('PATCH', '/members/:id', ({ id: email, body }) => {
    const member = find(db.members, (other) => other.email === email);
    const changed = { ...member, ...memberFields(member, body) };
    db.members = db.members.map((other) =>
      other === member ? changed : other,
    );
    if ('role' in body) {
      logEvent('member.change_role', `${shortName(member)}, ${body.role}`);
    } else {
      logEvent(
        body.suspended ? 'member.suspend' : 'member.reactivate',
        shortName(member),
      );
    }
  }),

  route('GET', '/events', ({ query }) => ofAccount(db.events, query)),

  ...settingsRoutes,
  ...integrationRoutes,
  ...viewRoutes,
  route('DELETE', '/workspace', () => {
    resetDatabase();
  }),
]);

/** An ID that no account has had. The events remember the deleted ones. */
export function nextAccountId(accounts: Account[], events: AuditEvent[]) {
  const ids = [
    ...accounts.map(({ id }) => id),
    ...events.map(({ accountId }) => accountId ?? ''),
  ];
  const numbers = ids.map((id) => Number(id.replace('ACC-', '')));
  return `ACC-${Math.max(...numbers) + 1}`;
}

function memberFields(member: Member, changes: MemberChanges): Partial<Member> {
  if ('role' in changes) return { role: changes.role };
  if (changes.suspended) return { status: 'Suspended' };
  // Someone who never signed in still has the invitation.
  return { status: member.lastActive ? 'Active' : 'Invited' };
}

function reasonAgainst(member?: Member) {
  if (!member) return 'Nobody at Meridian uses this address.';
  return member.status === 'Suspended'
    ? 'This member is suspended. Ask an administrator.'
    : 'This member hasn’t accepted the invitation yet.';
}

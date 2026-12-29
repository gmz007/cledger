import { queryOptions } from '@tanstack/react-query';
import { createClient } from '../../shared/apiClient';
import type {
  Account,
  AccountChange,
  MonthlyRevenue,
  NewAccount,
} from '../accounts/accounts';
import type { AuditEvent } from '../audit/events';
import type { Invoice, InvoiceAction } from '../billing/invoices';
import { server } from '../server/server';
import type { Session } from '../session/session';
import type { ApiKey, Settings } from '../settings/settings';
import type { Ticket, TicketChanges } from '../support/tickets';
import type { DailyCalls } from '../usage/usage';
import type { Member, MemberChanges, NewMember } from '../users/members';

const request = createClient(server);

// What can be loaded. Pass these to useQuery or useQueries.

/** The path also names the result in the cache. */
const load = <Result>(path: string) =>
  queryOptions({
    queryKey: [path],
    queryFn: () => request<Result>('GET', path),
  });

const ofAccount = (accountId?: string) =>
  accountId ? `?accountId=${accountId}` : '';

export const sessionQuery = load<Session>('/session');
export const accountsQuery = load<Account[]>('/accounts');
export const accountQuery = (id: string) => load<Account>(`/accounts/${id}`);
export const revenueQuery = load<MonthlyRevenue[]>('/revenue/months');
export const dailyCallsQuery = load<DailyCalls[]>('/usage/days');
export const invoicesQuery = (accountId?: string) =>
  load<Invoice[]>(`/invoices${ofAccount(accountId)}`);
export const ticketsQuery = (accountId?: string) =>
  load<Ticket[]>(`/tickets${ofAccount(accountId)}`);
export const eventsQuery = (accountId?: string) =>
  load<AuditEvent[]>(`/events${ofAccount(accountId)}`);
export const membersQuery = load<Member[]>('/members');
export const settingsQuery = load<Settings>('/settings');
export const apiKeysQuery = load<ApiKey[]>('/api-keys');

// What can be changed. Pass these to useChange.

export const signIn = (email: string) => request('POST', '/session', { email });

export const signOut = () => request('DELETE', '/session');

export const requestAccess = (screen: string) =>
  request('POST', '/access-requests', { screen });

export const addAccount = (account: NewAccount) =>
  request<Account>('POST', '/accounts', account);

export const deleteAccount = (id: string) =>
  request('DELETE', `/accounts/${id}`);

/** Returns the ID to undo the change with, and the accounts as they are now. */
export const changeAccounts = (change: AccountChange) =>
  request<{ id: string; accounts: Account[] }>(
    'POST',
    '/account-changes',
    change,
  );

export const undoAccountChange = (id: string) =>
  request('DELETE', `/account-changes/${id}`);

export const updateInvoice = (input: { id: string; action: InvoiceAction }) =>
  request('POST', `/invoices/${input.id}/${input.action}`);

export const updateTickets = (input: {
  ids: string[];
  changes: TicketChanges;
}) => request('PATCH', '/tickets', input);

export const replyToTicket = (input: { id: string; text: string }) =>
  request('POST', `/tickets/${input.id}/messages`, { text: input.text });

export const inviteMember = (member: NewMember) =>
  request('POST', '/members', member);

export const updateMember = (input: {
  member: Member;
  changes: MemberChanges;
}) =>
  request(
    'PATCH',
    `/members/${encodeURIComponent(input.member.email)}`,
    input.changes,
  );

export const saveSettings = (settings: Settings) =>
  request('PUT', '/settings', settings);

export const revokeApiKey = ({ prefix }: ApiKey) =>
  request('DELETE', `/api-keys/${prefix}`);

export const deleteWorkspace = () => request('DELETE', '/workspace');

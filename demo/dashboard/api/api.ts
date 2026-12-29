import { queryOptions } from '@tanstack/react-query';
import { createClient } from '../../shared/apiClient';
import type {
  Account,
  AccountChange,
  MonthlyRevenue,
  NewAccount,
} from '../accounts/accounts';
import type { AuditEvent } from '../audit/events';
import type {
  BillingRunItem,
  Invoice,
  InvoiceAction,
} from '../billing/invoices';
import type { ApiKey, CreatedApiKey, NewApiKey } from '../integrations/apiKeys';
import type {
  Integration,
  IntegrationSetup,
} from '../integrations/integrations';
import type {
  Delivery,
  RateLimit,
  Webhook,
  WebhookSetup,
} from '../integrations/webhooks';
import { server } from '../server/server';
import type { Session } from '../session/session';
import type { Settings } from '../settings/settings';
import type {
  AddressCheck,
  AddressKind,
  Certificate,
} from '../settings/singleSignOn';
import type {
  AssignmentRules,
  NewTicket,
  Ticket,
  TicketChanges,
} from '../support/tickets';
import type { DailyCalls } from '../usage/usage';
import type { ScreenId } from '../screens';
import type {
  Member,
  MemberChanges,
  NewMember,
  Preferences,
  Profile,
  RoleScreens,
} from '../users/members';
import type { ListId, NewSavedView, SavedView } from '../views/views';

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
/** What a billing run until that day would issue. */
export const billingRunQuery = (until: string) =>
  load<BillingRunItem[]>(`/billing-runs/preview?until=${until}`);
export const assignmentRulesQuery = load<AssignmentRules>('/assignment-rules');
export const ticketsQuery = (accountId?: string) =>
  load<Ticket[]>(`/tickets${ofAccount(accountId)}`);
export const eventsQuery = (accountId?: string) =>
  load<AuditEvent[]>(`/events${ofAccount(accountId)}`);
export const auditRetentionQuery = load<{ months: number }>('/audit-retention');
export const membersQuery = load<Member[]>('/members');
export const rolesQuery = load<RoleScreens>('/roles');
/** Of the person who is signed in. */
export const preferencesQuery = load<Preferences>('/me/preferences');
export const viewsQuery = (list: ListId) =>
  load<SavedView[]>(`/views?list=${list}`);
export const settingsQuery = load<Settings>('/settings');
export const addressCheckQuery = (kind: AddressKind, url: string) =>
  load<AddressCheck>(`/address-checks/${kind}?url=${encodeURIComponent(url)}`);
export const apiKeysQuery = load<ApiKey[]>('/api-keys');
export const integrationsQuery = load<Integration[]>('/integrations');
export const webhooksQuery = load<Webhook[]>('/webhooks');
export const deliveriesQuery = (webhookId: string) =>
  load<Delivery[]>(`/webhooks/${webhookId}/deliveries`);
export const rateLimitQuery = load<RateLimit>('/rate-limit');

// What can be changed. Pass these to useChange.

/** Without a password, signs in through the identity provider or a link. */
export const signIn = (input: { email: string; password?: string }) =>
  request<{ startScreen: ScreenId }>('POST', '/session', input);

export const signOut = () => request('DELETE', '/session');

export const resetPassword = (email: string) =>
  request('POST', '/password-resets', { email });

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

/** Returns the invoices it issued. */
export const runBilling = (until: string) =>
  request<Invoice[]>('POST', '/billing-runs', { until });

/** Reminds of every invoice that is overdue. */
export const sendReminders = () => request('POST', '/reminders');

export const addTicket = (ticket: NewTicket) =>
  request<Ticket>('POST', '/tickets', ticket);

/** `assignWaiting` also applies them to the open tickets that nobody has. */
export const saveAssignmentRules = (input: {
  rules: AssignmentRules;
  assignWaiting: boolean;
}) => request<{ assigned: number }>('PUT', '/assignment-rules', input);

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

export const saveRoles = (roles: RoleScreens) =>
  request('PUT', '/roles', roles);

export const saveProfile = (profile: Profile) =>
  request('PATCH', '/me', profile);

export const savePreferences = (preferences: Preferences) =>
  request('PUT', '/me/preferences', preferences);

export const saveAuditRetention = (months: number) =>
  request('PUT', '/audit-retention', { months });

export const saveSettings = (settings: Settings) =>
  request('PUT', '/settings', settings);

export const addView = (view: NewSavedView) => request('POST', '/views', view);

export const deleteView = ({ id }: SavedView) =>
  request('DELETE', `/views/${id}`);

/** Returns what is in the file. It isn't used until the settings are saved. */
export const uploadCertificate = async (file: File) =>
  request<Certificate>('POST', '/certificates', {
    fileName: file.name,
    content: await file.text(),
  });

export const createApiKey = (key: NewApiKey) =>
  request<CreatedApiKey>('POST', '/api-keys', key);

/** Returns a new key. The old one works for one more day. */
export const rotateApiKey = ({ prefix }: ApiKey) =>
  request<CreatedApiKey>('POST', `/api-keys/${prefix}/rotate`);

export const revokeApiKey = ({ prefix }: ApiKey) =>
  request('DELETE', `/api-keys/${prefix}`);

/** Connects a service, or changes one that is connected. */
export const setUpIntegration = (input: { id: string } & IntegrationSetup) => {
  const { id, ...setup } = input;
  return request('PUT', `/integrations/${id}`, setup);
};

export const disconnectIntegration = ({ id }: Integration) =>
  request('DELETE', `/integrations/${id}`);

/** Without an ID, adds a new one. */
export const saveWebhook = (input: { id?: string } & WebhookSetup) => {
  const { id, ...setup } = input;
  return id
    ? request('PUT', `/webhooks/${id}`, setup)
    : request('POST', '/webhooks', setup);
};

export const deleteWebhook = ({ id }: Webhook) =>
  request('DELETE', `/webhooks/${id}`);

export const testWebhook = ({ id }: Webhook) =>
  request('POST', `/webhooks/${id}/test`);

export const resendDelivery = ({ id }: Delivery) =>
  request('POST', `/deliveries/${id}/resend`);

export const deleteWorkspace = () => request('DELETE', '/workspace');

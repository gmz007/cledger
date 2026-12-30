import { queryOptions } from '@tanstack/react-query';
import type { AddressKind } from '../settings/singleSignOn';
import type { ListId } from '../views/views';
import { getAccount, getAccounts, getRevenue } from './accounts';
import { getAuditRetention, getEvents } from './auditLog';
import { getInvoices, previewBillingRun } from './billing';
import {
  getApiKeys,
  getDeliveries,
  getIntegrations,
  getRateLimit,
  getWebhooks,
} from './integrations';
import { getMembers, getPreferences, getRoles } from './members';
import { getSession } from './session';
import { findAddressProblem, getSettings } from './settings';
import { getAssignmentRules, getTickets } from './tickets';
import { getDailyCalls } from './usage';
import { getViews } from './views';

// What screens load. Pass these to useQuery or useQueries, which keep the
// results under their key.

export const sessionQuery = queryOptions({
  queryKey: ['session'],
  queryFn: getSession,
});

export const accountsQuery = queryOptions({
  queryKey: ['accounts'],
  queryFn: getAccounts,
});

export const accountQuery = (id: string) =>
  queryOptions({
    queryKey: ['accounts', id],
    queryFn: () => getAccount(id),
  });

export const revenueQuery = queryOptions({
  queryKey: ['revenue'],
  queryFn: getRevenue,
});

export const dailyCallsQuery = queryOptions({
  queryKey: ['daily-calls'],
  queryFn: getDailyCalls,
});

export const invoicesQuery = (accountId?: string) =>
  queryOptions({
    queryKey: ['invoices', accountId],
    queryFn: () => getInvoices(accountId),
  });

export const billingRunQuery = (until: string) =>
  queryOptions({
    queryKey: ['billing-run', until],
    queryFn: () => previewBillingRun(until),
  });

export const ticketsQuery = (accountId?: string) =>
  queryOptions({
    queryKey: ['tickets', accountId],
    queryFn: () => getTickets(accountId),
  });

export const assignmentRulesQuery = queryOptions({
  queryKey: ['assignment-rules'],
  queryFn: getAssignmentRules,
});

export const eventsQuery = (accountId?: string) =>
  queryOptions({
    queryKey: ['events', accountId],
    queryFn: () => getEvents(accountId),
  });

export const auditRetentionQuery = queryOptions({
  queryKey: ['audit-retention'],
  queryFn: getAuditRetention,
});

export const membersQuery = queryOptions({
  queryKey: ['members'],
  queryFn: getMembers,
});

export const rolesQuery = queryOptions({
  queryKey: ['roles'],
  queryFn: getRoles,
});

export const preferencesQuery = queryOptions({
  queryKey: ['preferences'],
  queryFn: getPreferences,
});

export const viewsQuery = (list: ListId) =>
  queryOptions({
    queryKey: ['views', list],
    queryFn: () => getViews(list),
  });

export const settingsQuery = queryOptions({
  queryKey: ['settings'],
  queryFn: getSettings,
});

export const addressProblemQuery = (kind: AddressKind, url: string) =>
  queryOptions({
    queryKey: ['address-problem', kind, url],
    queryFn: () => findAddressProblem(kind, url),
  });

export const apiKeysQuery = queryOptions({
  queryKey: ['api-keys'],
  queryFn: getApiKeys,
});

export const integrationsQuery = queryOptions({
  queryKey: ['integrations'],
  queryFn: getIntegrations,
});

export const webhooksQuery = queryOptions({
  queryKey: ['webhooks'],
  queryFn: getWebhooks,
});

export const deliveriesQuery = (webhookId: string) =>
  queryOptions({
    queryKey: ['deliveries', webhookId],
    queryFn: () => getDeliveries(webhookId),
  });

export const rateLimitQuery = queryOptions({
  queryKey: ['rate-limit'],
  queryFn: getRateLimit,
});

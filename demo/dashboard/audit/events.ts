/** Everything that is recorded, with its name in words. */
export const eventNames = {
  'account.create': 'Account added',
  'account.update': 'Account updated',
  'account.change_plan': 'Plan changed',
  'account.renew': 'Contract renewed',
  'account.suspend': 'Account suspended',
  'account.reactivate': 'Account reactivated',
  'account.restore': 'Change undone',
  'account.delete': 'Account deleted',
  'invoice.issue': 'Invoice issued',
  'invoice.create': 'Invoice written',
  'invoice.update': 'Invoice changed',
  'invoice.delete': 'Draft deleted',
  'invoice.schedule': 'Invoice scheduled',
  'invoice.send': 'Invoice sent',
  'invoice.open': 'Invoice opened',
  'invoice.transfer': 'Transfer announced',
  'invoice.pay': 'Payment recorded',
  'invoice.remind': 'Reminder sent',
  'invoice.credit': 'Invoice credited',
  'payment.retry': 'Card charged again',
  'usage.over_quota': 'Quota exceeded',
  'ticket.create': 'Ticket opened',
  'ticket.update': 'Ticket updated',
  'ticket.reply': 'Ticket answered',
  'ticket.close': 'Ticket closed',
  'member.invite': 'Member invited',
  'member.change_role': 'Role changed',
  'member.update': 'Profile changed',
  'member.suspend': 'Member suspended',
  'member.reactivate': 'Member reactivated',
  'role.update': 'Role changed for everyone',
  'access.request': 'Access requested',
  'apikey.create': 'API key created',
  'apikey.rotate': 'API key rotated',
  'apikey.revoke': 'API key revoked',
  'integration.connect': 'Service connected',
  'integration.update': 'Service configured',
  'integration.disconnect': 'Service disconnected',
  'webhook.create': 'Webhook added',
  'webhook.update': 'Webhook updated',
  'webhook.delete': 'Webhook deleted',
  'settings.update': 'Settings changed',
  'auth.sign_in': 'Signed in',
  'auth.sign_out': 'Signed out',
};

export type EventCode = keyof typeof eventNames;
export type EventResult = 'Success' | 'Failed' | 'Denied';

export interface AuditEvent {
  /** In UTC, such as 2026-08-31T09:02:41. */
  time: string;
  /** A person or a service. */
  actor: string;
  event: EventCode;
  target: string;
  /** Why, in the words of the person who did it, or a detail such as the card. */
  reason?: string;
  accountId?: string;
  result: EventResult;
  /** The IP address it came from. */
  address: string;
}

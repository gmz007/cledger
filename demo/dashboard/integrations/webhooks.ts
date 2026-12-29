import type { EventCode } from '../audit/events';

/** The events that can be sent to other systems. */
export const webhookEvents = [
  'account.create',
  'account.change_plan',
  'account.suspend',
  'invoice.issue',
  'invoice.pay',
  'usage.over_quota',
  'ticket.update',
  'ticket.close',
] as const satisfies EventCode[];

export type WebhookEvent = (typeof webhookEvents)[number];

/** An address that is told about events as they happen. */
export interface Webhook {
  id: string;
  url: string;
  events: WebhookEvent[];
  /** Deliveries in the last 24 hours, and how many of those failed. */
  sent: number;
  failed: number;
}

export type WebhookSetup = Pick<Webhook, 'url' | 'events'>;

export interface Delivery {
  id: string;
  webhookId: string;
  time: string;
  event: WebhookEvent | 'test';
  /** The HTTP status that the address answered with. */
  status: number;
}

export const hasFailed = ({ status }: Delivery) => status >= 400;

/** How much this workspace itself uses the API. */
export interface RateLimit {
  requests: number;
  /** The most requests in a month. */
  limit: number;
  /** The most requests in a second. */
  burst: number;
  resets: string;
}

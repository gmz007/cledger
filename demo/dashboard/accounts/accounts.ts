import { toOptions } from '../../shared/toOptions';

export type Plan = 'Standard' | 'Growth' | 'Enterprise';
export type AccountStatus =
  'Active' | 'Onboarding' | 'Renewal due' | 'Suspended';
export type PaymentMethod = 'Bank transfer' | 'Direct debit' | 'Card';

export const paymentMethods: PaymentMethod[] = [
  'Bank transfer',
  'Direct debit',
  'Card',
];

/** A customer of Meridian. */
export interface Account {
  id: string;
  name: string;
  /** What the customer uses Meridian for. */
  about: string;
  location: string;
  /** The person to talk to, and their job. */
  contact: string;
  /** Who at Meridian looks after the account. */
  owner: string;
  plan: Plan;
  /** The plan it moves to later, and the day it does. */
  nextPlan?: { plan: Plan; startsOn: string };
  /** How many people can use the app. */
  seats: number;
  since: string;
  renews: string;
  status: AccountStatus;
  /** What a suspended account goes back to when it is reactivated. */
  statusBefore?: AccountStatus;
  paymentMethod: PaymentMethod;
  /** Calls to the API this month. */
  apiCalls: number;
  /** Photos and reports stored, in GB. */
  storage: number;
}

/** The name and address of the person to talk to. */
export function contactOf({
  contact,
  name,
}: Pick<Account, 'contact' | 'name'>) {
  const person = contact.split(',')[0]!.trim();
  const [first = '', ...others] = toLetters(person.replace(/^Dr\. /, '')).split(
    ' ',
  );
  const mailbox = [first.slice(0, 1), others.join('')].filter(Boolean);
  return {
    name: person,
    email: person
      ? `${mailbox.join('.')}@${toLetters(name).replaceAll(' ', '')}.example`
      : '',
  };
}

/** Turns José O’Neill into jose oneill, for an email address. */
const toLetters = (text: string) =>
  text
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z ]/g, '');

/** What each plan costs and includes, per seat and month. */
export const plans: Record<
  Plan,
  { price: number; apiCalls: number; storage: number; adds: string }
> = {
  Standard: {
    price: 7,
    apiCalls: 5000,
    storage: 2,
    adds: 'Checklists, photos, reports and work without a signal',
  },
  Growth: {
    price: 9,
    apiCalls: 20_000,
    storage: 5,
    adds: 'Sensors, webhooks and links to other systems',
  },
  Enterprise: {
    price: 12,
    apiCalls: 30_000,
    storage: 10,
    adds: 'Single sign-on, an audit log and a choice of data region',
  },
};

export const planNames = Object.keys(plans) as Plan[];

export const planOptions = toOptions(planNames);

export const statusColors = {
  Active: 'success',
  Onboarding: 'info',
  'Renewal due': 'warning',
  Suspended: 'error',
} as const;

export const yearlyRevenue = ({
  plan,
  seats,
}: Pick<Account, 'plan' | 'seats'>) => plans[plan].price * seats * 12;

/** A suspended account pays nothing until it is reactivated. */
export const isPaying = (account: Account) => account.status !== 'Suspended';

/** An account can also go back to the plan it has, before it moves to another. */
export const canMoveTo = (account: Account, plan: Plan) =>
  account.plan !== plan || account.nextPlan !== undefined;

export const totalRevenue = (accounts: Account[]) =>
  accounts.reduce((total, account) => total + yearlyRevenue(account), 0);

export const totalSeats = (accounts: Account[]) =>
  accounts.reduce((total, { seats }) => total + seats, 0);

/** What a person fills in to add an account. The rest is filled in for them. */
export type NewAccount = Pick<
  Account,
  'name' | 'contact' | 'location' | 'owner' | 'plan' | 'seats'
>;

/** Something done to one or more accounts at once, which can be undone. */
export type AccountChange = { accountIds: string[] } & (
  | { type: 'suspend' | 'reactivate' | 'renew' }
  | { type: 'reassign'; owner: string }
  | { type: 'change-plan'; plan: Plan; startsOn: string; reason?: string }
);

export interface MonthlyRevenue {
  /** The first day of the month. */
  month: string;
  /** What the accounts of that month pay in a year. */
  revenue: number;
}

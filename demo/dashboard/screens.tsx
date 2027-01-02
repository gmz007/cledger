import {
  accountsIcon,
  auditIcon,
  billingIcon,
  overviewIcon,
  settingsIcon,
  storyIcon,
  supportIcon,
  usageIcon,
  usersIcon,
} from '../shared/icons';

export const screens = {
  overview: { label: 'Overview', icon: overviewIcon },
  accounts: { label: 'Accounts', icon: accountsIcon },
  billing: { label: 'Billing', icon: billingIcon },
  usage: { label: 'Usage', icon: usageIcon },
  support: { label: 'Support queue', icon: supportIcon },
  users: { label: 'Users & roles', icon: usersIcon },
  audit: { label: 'Audit log', icon: auditIcon },
  settings: { label: 'Settings', icon: settingsIcon },
  about: { label: 'About Meridian', icon: storyIcon },
};

export type ScreenId = keyof typeof screens;

export const adminScreens: ScreenId[] = ['users', 'audit', 'settings'];

/** The screens that depend on the role. Everyone can read the story. */
export const restrictedScreens = (Object.keys(screens) as ScreenId[]).filter(
  (id) => id !== 'about',
);

export const isScreen = (id: string): id is ScreenId =>
  Object.hasOwn(screens, id);

/** The address of a screen, or of one record or section in it. */
export const hrefOf = (screen: ScreenId, record?: string) =>
  `#/${screen}${record ? `/${record}` : ''}`;

/** The page of an invoice that its customer gets to see, without a sign-in. */
export const customerHref = (invoiceId: string) => `#/invoice/${invoiceId}`;

export function openScreen(screen: ScreenId, record?: string) {
  window.location.hash = hrefOf(screen, record);
}

/** Goes to an address in place of this one, which Back then skips. */
export function replaceAddress(href: string) {
  const address = new URL(window.location.href);
  address.hash = href;
  window.location.replace(address);
}

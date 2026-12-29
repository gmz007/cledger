import type { ScreenId } from '../screens';
import { toOptions } from '../shared/toOptions';

export type Role = 'Administrator' | 'Finance' | 'Support' | 'Engineering';
export type MemberStatus = 'Active' | 'Invited' | 'Suspended';

/** Someone who works at Meridian. */
export interface Member {
  /** Also identifies the member. */
  email: string;
  name: string;
  job: string;
  office: string;
  role: Role;
  lastActive: string | null;
  status: MemberStatus;
}

/** What each role is for, and the screens it opens. */
export const roles: Record<Role, { purpose: string; screens: ScreenId[] }> = {
  Administrator: {
    purpose: 'Every screen',
    screens: [
      'overview',
      'accounts',
      'billing',
      'usage',
      'support',
      'users',
      'audit',
      'settings',
    ],
  },
  Finance: {
    purpose: 'Accounts, billing and usage',
    screens: ['overview', 'accounts', 'billing', 'usage'],
  },
  Support: {
    purpose: 'Accounts, usage and support',
    screens: ['overview', 'accounts', 'usage', 'support'],
  },
  Engineering: {
    purpose: 'Usage, support and audit log',
    screens: ['overview', 'usage', 'support', 'audit'],
  },
};

export const roleNames = Object.keys(roles) as Role[];

export const roleOptions = toOptions(roleNames);

export const canOpen = (member: Member, screen: ScreenId) =>
  screen === 'about' || roles[member.role].screens.includes(screen);

/** Turns Alice Whitfield into A. Whitfield, as records name people. */
export function shortName({ name }: Pick<Member, 'name'>) {
  const [first = '', ...others] = name.split(' ');
  return others.length > 0 ? `${first[0]}. ${others.join(' ')}` : first;
}

/** The active members who can open a screen, by their short name. */
export const namesOfMembersWith = (screen: ScreenId, members: Member[]) =>
  members
    .filter((member) => member.status === 'Active' && canOpen(member, screen))
    .map(shortName);

/** What a person fills in to invite someone. */
export type NewMember = Pick<Member, 'name' | 'email' | 'job' | 'role'>;

export type MemberChanges = { role: Role } | { suspended: boolean };

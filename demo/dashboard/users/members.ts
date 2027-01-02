import { restrictedScreens, screens, type ScreenId } from '../screens';
import { toOptions } from '../../shared/toOptions';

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
  /** What the role opens. */
  screens: ScreenId[];
  lastActive: string | null;
  status: MemberStatus;
}

/** A member as it is stored. The screens come from the role. */
export type MemberRecord = Omit<Member, 'screens'>;

/** The screens that each role opens. */
export type RoleScreens = Record<Role, ScreenId[]>;

export const roleNames: Role[] = [
  'Administrator',
  'Finance',
  'Support',
  'Engineering',
];

export const roleOptions = toOptions(roleNames);

export const canOpen = (member: Pick<Member, 'screens'>, screen: ScreenId) =>
  screen === 'about' || member.screens.includes(screen);

/** Says what a role opens, such as "Accounts, billing and usage". */
export function describeScreens(ids: ScreenId[]) {
  if (ids.length === restrictedScreens.length) return 'Every screen';
  // Every role has the overview.
  const labels = ids
    .filter((id) => id !== 'overview')
    .map((id) => screens[id].label.toLowerCase());
  if (labels.length === 0) return 'Only the overview';
  const text = new Intl.ListFormat('en-GB').format(labels);
  return text[0]!.toUpperCase() + text.slice(1);
}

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

/** What people can change about themselves. */
export type Profile = Pick<Member, 'job' | 'office'>;

export const officeOptions = toOptions(['Dublin', 'Boston', 'Singapore']);

export type EmailTopic = 'ticket-assigned' | 'renewal-due' | 'usage-report';

export const emailTopics: { value: EmailTopic; label: string }[] = [
  { value: 'ticket-assigned', label: 'A ticket is assigned to me' },
  { value: 'renewal-due', label: 'A renewal of mine is due' },
  { value: 'usage-report', label: 'The usage report is ready' },
];

/** How the app works for one person. */
export interface Preferences {
  /** What opens after signing in. */
  startScreen: ScreenId;
  emails: EmailTopic[];
}

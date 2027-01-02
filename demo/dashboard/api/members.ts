import {
  FieldError,
  simulateLoad,
  simulateSave,
} from '../../shared/connection';
import {
  roleNames,
  shortName,
  type Member,
  type MemberChanges,
  type MemberRecord,
  type NewMember,
  type Preferences,
  type Profile,
  type Role,
  type RoleScreens,
} from '../users/members';
import { initialPreferences } from '../users/sampleMembers';
import { currentUser, db, logEvent, withScreens } from '../data';
import {
  hasText,
  toPage,
  type ListRequest,
  type Page,
} from '../../shared/lists';

export async function getMembers(): Promise<Member[]> {
  await simulateLoad();
  return db.members.map(withScreens);
}

export interface MemberFilters {
  query: string;
  role: string;
  status: string;
}

export async function searchMembers(
  request: ListRequest<MemberFilters>,
): Promise<Page<Member>> {
  await simulateLoad();
  const { filters } = request;
  const matching = db.members
    .map(withScreens)
    .filter(
      ({ name, email, job, role, status }) =>
        hasText(filters.query, [name, email, job]) &&
        (filters.role === 'all' || filters.role === role) &&
        (filters.status === 'all' || filters.status === status),
    );
  return toPage(matching, request, {
    name: (a, b) => a.name.localeCompare(b.name),
    role: (a, b) => a.role.localeCompare(b.role),
  });
}

/** How many members have each role. */
export async function countMembers(): Promise<Record<Role, number>> {
  await simulateLoad();
  const counts = roleNames.map((role) => [
    role,
    db.members.filter((member) => member.role === role).length,
  ]);
  return Object.fromEntries(counts);
}

export async function inviteMember(fields: NewMember): Promise<void> {
  await simulateSave();
  if (db.members.some(({ email }) => email === fields.email)) {
    throw new FieldError('email', 'Someone already uses this address.');
  }
  const member: MemberRecord = {
    ...fields,
    office: '',
    lastActive: null,
    status: 'Invited',
  };
  db.members = [member, ...db.members];
  logEvent('member.invite', shortName(member));
}

export async function updateMember({
  member,
  changes,
}: {
  member: Member;
  changes: MemberChanges;
}): Promise<void> {
  await simulateSave();
  db.members = db.members.map((other) =>
    other.email === member.email
      ? { ...other, ...memberFields(other, changes) }
      : other,
  );
  if ('role' in changes) {
    logEvent('member.change_role', `${shortName(member)}, ${changes.role}`);
  } else {
    logEvent(
      changes.suspended ? 'member.suspend' : 'member.reactivate',
      shortName(member),
    );
  }
}

export async function getRoles(): Promise<RoleScreens> {
  await simulateLoad();
  return db.roleScreens;
}

export async function saveRoles(roles: RoleScreens): Promise<void> {
  await simulateSave();
  const changed = roleNames.filter(
    (role) => String(roles[role]) !== String(db.roleScreens[role]),
  );
  db.roleScreens = roles;
  logEvent('role.update', changed.join(', '));
}

/** Changes the profile of the person who is signed in. */
export async function saveProfile({ job, office }: Profile): Promise<void> {
  await simulateSave();
  db.members = db.members.map((member) =>
    member.email === db.userEmail ? { ...member, job, office } : member,
  );
  logEvent('member.update', shortName(currentUser()!));
}

/** Of the person who is signed in. */
export async function getPreferences(): Promise<Preferences> {
  await simulateLoad();
  return preferencesOf(db.userEmail!);
}

export async function savePreferences(preferences: Preferences): Promise<void> {
  await simulateSave();
  db.preferences = { ...db.preferences, [db.userEmail!]: preferences };
}

export const preferencesOf = (email: string) =>
  db.preferences[email] ?? initialPreferences;

function memberFields(
  member: MemberRecord,
  changes: MemberChanges,
): Partial<MemberRecord> {
  if ('role' in changes) return { role: changes.role };
  if (changes.suspended) return { status: 'Suspended' };
  // Someone who never signed in still has the invitation.
  return { status: member.lastActive ? 'Active' : 'Invited' };
}

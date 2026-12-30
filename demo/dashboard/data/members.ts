import { change, FieldError, load } from '../../shared/loadAndChange';
import {
  roleNames,
  shortName,
  type Member,
  type MemberChanges,
  type MemberRecord,
  type NewMember,
  type Preferences,
  type Profile,
  type RoleScreens,
} from '../users/members';
import { initialPreferences } from '../users/sampleMembers';
import { currentUser, db, logEvent, withScreens } from './database';

export const membersQuery = load(['members'], () =>
  db.members.map(withScreens),
);

export const inviteMember = change((fields: NewMember) => {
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
});

export const updateMember = change(
  ({ member, changes }: { member: Member; changes: MemberChanges }) => {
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
  },
);

export const rolesQuery = load(['roles'], () => db.roleScreens);

export const saveRoles = change((roles: RoleScreens) => {
  const changed = roleNames.filter(
    (role) => String(roles[role]) !== String(db.roleScreens[role]),
  );
  db.roleScreens = roles;
  logEvent('role.update', changed.join(', '));
});

/** Changes the profile of the person who is signed in. */
export const saveProfile = change(({ job, office }: Profile) => {
  db.members = db.members.map((member) =>
    member.email === db.userEmail ? { ...member, job, office } : member,
  );
  logEvent('member.update', shortName(currentUser()!));
});

/** Of the person who is signed in. */
export const preferencesQuery = load(['preferences'], () =>
  preferencesOf(db.userEmail!),
);

export const savePreferences = change((preferences: Preferences) => {
  db.preferences = { ...db.preferences, [db.userEmail!]: preferences };
});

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

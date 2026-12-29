import { HttpError, route } from '../../shared/mockServer';
import type { ScreenId } from '../screens';
import type { Session } from '../session/session';
import {
  roleNames,
  shortName,
  type MemberChanges,
  type NewMember,
  type Preferences,
  type Profile,
  type RoleScreens,
} from '../users/members';
import {
  examplePassword,
  initialPreferences,
  type MemberRecord,
} from './data/members';
import { currentUser, db, find, logEvent, withScreens } from './database';

/** Signing in, who can, and what they may open. */
export const memberRoutes = [
  route('GET', '/session', (): Session => {
    const { workspaceName, singleSignOn, providerName, sessionTimeout } =
      db.settings;
    return {
      user: currentUser(),
      workspace: { workspaceName, singleSignOn, providerName, sessionTimeout },
    };
  }),
  route<{ email: string; password?: string }>(
    'POST',
    '/session',
    ({ body: { email, password } }): { startScreen: ScreenId } => {
      const member = findByEmail(email);
      if (member?.status !== 'Active') {
        throw new HttpError(422, reasonAgainst(member), 'email');
      }
      if (password !== undefined) checkPassword(member, password);
      db.userEmail = member.email;
      logEvent(
        'auth.sign_in',
        password === undefined ? 'Dashboard' : 'Dashboard, with a password',
      );
      // The role may no longer open the screen that was chosen.
      const { startScreen } = preferencesOf(member.email);
      const canOpenIt = withScreens(member).screens.includes(startScreen);
      return { startScreen: canOpenIt ? startScreen : 'overview' };
    },
  ),
  route('DELETE', '/session', () => {
    logEvent('auth.sign_out', 'Dashboard');
    db.userEmail = null;
  }),
  route<{ email: string }>('POST', '/password-resets', ({ body }) => {
    if (body.email.trim() === '') {
      throw new HttpError(422, 'Enter your email address first.', 'email');
    }
    // Doesn't tell a stranger which addresses exist.
  }),
  route<{ screen: string }>('POST', '/access-requests', ({ body }) => {
    logEvent('access.request', body.screen);
  }),

  route<Profile>('PATCH', '/me', ({ body: { job, office } }) => {
    db.members = db.members.map((member) =>
      member.email === db.userEmail ? { ...member, job, office } : member,
    );
    logEvent('member.update', shortName(currentUser()!));
  }),
  route('GET', '/me/preferences', () => preferencesOf(db.userEmail!)),
  route<Preferences>('PUT', '/me/preferences', ({ body }) => {
    db.preferences = { ...db.preferences, [db.userEmail!]: body };
  }),

  route('GET', '/members', () => db.members.map(withScreens)),
  route<NewMember>('POST', '/members', ({ body }) => {
    if (db.members.some(({ email }) => email === body.email)) {
      throw new HttpError(409, 'Someone already uses this address.', 'email');
    }
    const member: MemberRecord = {
      ...body,
      office: '',
      lastActive: null,
      status: 'Invited',
    };
    db.members = [member, ...db.members];
    logEvent('member.invite', shortName(member));
  }),
  route<MemberChanges>('PATCH', '/members/:id', ({ id: email, body }) => {
    const member = find(db.members, (other) => other.email === email);
    const changed = { ...member, ...memberFields(member, body) };
    db.members = db.members.map((other) =>
      other === member ? changed : other,
    );
    if ('role' in body) {
      logEvent('member.change_role', `${shortName(member)}, ${body.role}`);
    } else {
      logEvent(
        body.suspended ? 'member.suspend' : 'member.reactivate',
        shortName(member),
      );
    }
  }),

  route('GET', '/roles', () => db.roleScreens),
  route<RoleScreens>('PUT', '/roles', ({ body }) => {
    const changed = roleNames.filter(
      (role) => String(body[role]) !== String(db.roleScreens[role]),
    );
    db.roleScreens = body;
    logEvent('role.update', changed.join(', '));
  }),
];

const findByEmail = (email: string) =>
  db.members.find((member) => member.email === email.trim().toLowerCase());

const preferencesOf = (email: string) =>
  db.preferences[email] ?? initialPreferences;

function checkPassword(member: MemberRecord, password: string) {
  if (db.settings.singleSignOn && member.role !== 'Administrator') {
    throw new HttpError(
      422,
      `Your role has to sign in with ${db.settings.providerName}.`,
      'email',
    );
  }
  if (password !== examplePassword) {
    throw new HttpError(422, 'The password is wrong.', 'password');
  }
}

function memberFields(
  member: MemberRecord,
  changes: MemberChanges,
): Partial<MemberRecord> {
  if ('role' in changes) return { role: changes.role };
  if (changes.suspended) return { status: 'Suspended' };
  // Someone who never signed in still has the invitation.
  return { status: member.lastActive ? 'Active' : 'Invited' };
}

function reasonAgainst(member?: MemberRecord) {
  if (!member) return 'Nobody at Meridian uses this address.';
  return member.status === 'Suspended'
    ? 'This member is suspended. Ask an administrator.'
    : 'This member hasn’t accepted the invitation yet.';
}

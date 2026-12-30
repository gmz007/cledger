import {
  FieldError,
  simulateLoad,
  simulateSave,
} from '../../shared/connection';
import type { ScreenId } from '../screens';
import type { Session } from '../session/session';
import type { MemberRecord } from '../users/members';
import { examplePassword } from '../users/sampleMembers';
import { currentUser, db, logEvent, withScreens } from './database';
import { preferencesOf } from './members';

export async function getSession(): Promise<Session> {
  await simulateLoad();
  const { workspaceName, singleSignOn, providerName, sessionTimeout } =
    db.settings;
  return {
    user: currentUser(),
    workspace: { workspaceName, singleSignOn, providerName, sessionTimeout },
  };
}

/** Without a password, signs in through the identity provider or a link. */
export async function signIn({
  email,
  password,
}: {
  email: string;
  password?: string;
}): Promise<{ startScreen: ScreenId }> {
  await simulateSave();
  const member = findByEmail(email);
  if (member?.status !== 'Active') {
    throw new FieldError('email', reasonAgainst(member));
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
}

export async function signOut(): Promise<void> {
  await simulateSave();
  logEvent('auth.sign_out', 'Dashboard');
  db.userEmail = null;
}

/** Sends nothing, and doesn't tell a stranger which addresses exist. */
export async function resetPassword(email: string): Promise<void> {
  await simulateSave();
  if (email.trim() === '') {
    throw new FieldError('email', 'Enter your email address first.');
  }
}

export async function requestAccess(screen: string): Promise<void> {
  await simulateSave();
  logEvent('access.request', screen);
}

const findByEmail = (email: string) =>
  db.members.find((member) => member.email === email.trim().toLowerCase());

function checkPassword(member: MemberRecord, password: string) {
  if (db.settings.singleSignOn && member.role !== 'Administrator') {
    throw new FieldError(
      'email',
      `Your role has to sign in with ${db.settings.providerName}.`,
    );
  }
  if (password !== examplePassword) {
    throw new FieldError('password', 'The password is wrong.');
  }
}

function reasonAgainst(member?: MemberRecord) {
  if (!member) return 'Nobody at Meridian uses this address.';
  return member.status === 'Suspended'
    ? 'This member is suspended. Ask an administrator.'
    : 'This member hasn’t accepted the invitation yet.';
}

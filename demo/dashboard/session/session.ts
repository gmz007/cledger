import type { Member } from '../users/members';
import type { Settings } from '../settings/settings';

/** What the app knows before anything else, also when nobody is signed in. */
export interface Session {
  user: Member | null;
  workspace: Pick<
    Settings,
    'workspaceName' | 'singleSignOn' | 'providerName' | 'sessionTimeout'
  >;
}

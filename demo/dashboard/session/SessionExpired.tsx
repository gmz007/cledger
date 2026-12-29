import { Button } from 'cledger';
import { countOf } from '../shared/format';
import type { Workspace } from '../workspace';
import { MessagePage } from './MessagePage';

export function SessionExpired({ workspace }: { workspace: Workspace }) {
  const { user, settings, signOut } = workspace;
  return (
    <main className="session" tabIndex={-1}>
      <MessagePage
        title="Your session expired"
        footnote={user.email}
        actions={
          <Button variant="primary" onClick={signOut}>
            Sign in again
          </Button>
        }
      >
        Sessions end after {countOf(Number(settings.sessionTimeout), 'hour')}.
        Unsaved changes were kept.
      </MessagePage>
    </main>
  );
}

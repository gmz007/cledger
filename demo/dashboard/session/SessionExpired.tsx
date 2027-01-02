import { Button } from 'cledger';
import { signOut } from '../api/session';
import { useChange } from '../../shared/useChange';
import { countOf } from '../../shared/format';
import type { Member } from '../users/members';
import { MessagePage } from './MessagePage';

export function SessionExpired(props: {
  user: Member;
  /** In hours. */
  timeout: string;
}) {
  const { user, timeout } = props;
  const leave = useChange(signOut);
  return (
    <main className="session" tabIndex={-1}>
      <MessagePage
        title="Your session expired"
        footnote={user.email}
        actions={
          <Button
            variant="primary"
            loading={leave.isSaving}
            onClick={() => leave.run()}
          >
            Sign in again
          </Button>
        }
      >
        Sessions end after {countOf(Number(timeout), 'hour')}. Unsaved changes
        were kept.
      </MessagePage>
    </main>
  );
}

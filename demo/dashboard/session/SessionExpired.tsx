import { Button } from 'cledger';
import { signOut } from '../data/session';
import { useChange } from '../data/useChange';
import { countOf } from '../shared/format';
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
            loading={leave.isPending}
            onClick={() => leave.mutate()}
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

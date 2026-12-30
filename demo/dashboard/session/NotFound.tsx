import { Button } from 'cledger';
import { openScreen } from '../screens';
import { MessagePage } from './MessagePage';

export function NotFound(props: {
  path: string;
  /** Whether the address is that of an account. */
  isAccount: boolean;
}) {
  const { path, isAccount } = props;
  return (
    <MessagePage
      title={
        isAccount ? 'That account doesn’t exist' : 'That page doesn’t exist'
      }
      footnote={path}
      actions={
        <>
          {isAccount && (
            <Button onClick={() => openScreen('audit')}>Open audit log</Button>
          )}
          <Button variant="primary" onClick={() => openScreen('overview')}>
            Back to overview
          </Button>
        </>
      }
    >
      {isAccount
        ? 'It may have been deleted. Check the audit log if you expected it to be here.'
        : 'Check the address, or start from the overview.'}
    </MessagePage>
  );
}

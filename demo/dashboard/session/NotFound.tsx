import { Button } from 'cledger';
import { openScreen } from '../screens';
import { MessagePage } from './MessagePage';

export function NotFound({ path }: { path: string }) {
  return (
    <MessagePage
      title="That page doesn’t exist"
      footnote={path}
      actions={
        <>
          <Button onClick={() => openScreen('audit')}>Open audit log</Button>
          <Button variant="primary" onClick={() => openScreen('overview')}>
            Back to overview
          </Button>
        </>
      }
    >
      The account may have been deleted. Check the audit log if you expected it
      to be here.
    </MessagePage>
  );
}

import { Button, Panel } from 'cledger';

export function Danger() {
  return (
    <Panel
      title="Danger zone"
      danger
      extra={<Button variant="destructive">Delete workspace</Button>}
    >
      Permanently removes all accounts, usage history and audit records.
    </Panel>
  );
}

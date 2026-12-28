import { Button, Panel } from 'cledger';

export function Destructive() {
  return (
    <Panel
      title="Danger zone"
      destructive
      extra={<Button variant="destructive">Delete workspace</Button>}
    >
      Permanently removes all accounts, usage history and audit records.
    </Panel>
  );
}

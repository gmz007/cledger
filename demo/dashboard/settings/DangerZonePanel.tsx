import { useState } from 'react';
import { Button, ConfirmDialog, Panel } from 'cledger';

export function DangerZonePanel(props: {
  workspaceName: string;
  onDeleteWorkspace: () => void;
}) {
  const { workspaceName, onDeleteWorkspace } = props;
  const [deleting, setDeleting] = useState(false);

  return (
    <Panel title="Danger zone" destructive>
      <div className="danger-row">
        <p>Permanently removes all accounts, tickets and settings.</p>
        <Button variant="destructive" onClick={() => setDeleting(true)}>
          Delete workspace
        </Button>
      </div>
      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        onConfirm={() => {
          setDeleting(false);
          onDeleteWorkspace();
        }}
        title="Delete workspace"
        description={workspaceName}
        warning={{
          title: 'This cannot be undone',
          description: 'In this example, it brings back the first records.',
        }}
        confirmText={workspaceName}
        confirmTextLabel="Type the workspace name to confirm"
        confirmLabel="Delete workspace"
      />
    </Panel>
  );
}

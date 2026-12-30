import { useState } from 'react';
import { Button, ConfirmDialog, Panel, useToast } from 'cledger';
import { deleteWorkspace } from '../api/settings';
import { useChange } from '../../shared/useChange';
import { openScreen } from '../screens';

export function DangerZonePanel(props: {
  workspaceName: string;
  onDeleted: () => void;
}) {
  const { workspaceName, onDeleted } = props;
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();
  const remove = useChange(deleteWorkspace, () => {
    onDeleted();
    openScreen('overview');
    toast.show({
      title: 'Workspace deleted',
      description: 'The example starts again with its first records.',
    });
  });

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
        onConfirm={() => remove.run()}
        confirmLoading={remove.isSaving}
        title="Delete workspace"
        description={workspaceName}
        warning={{
          title: 'This cannot be undone',
          description: 'In this example, it brings back the first records.',
        }}
        textToType={workspaceName}
        textToTypeLabel="Type the workspace name to confirm"
        confirmLabel="Delete workspace"
      />
    </Panel>
  );
}

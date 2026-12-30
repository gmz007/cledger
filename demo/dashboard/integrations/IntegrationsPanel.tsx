import { useState } from 'react';
import {
  Badge,
  Button,
  ConfirmDialog,
  Panel,
  Table,
  useToast,
  type TableColumn,
} from 'cledger';
import { disconnectIntegration } from '../api/integrations';
import { useChange } from '../../shared/useChange';
import { IntegrationModal } from './IntegrationModal';
import { integrationStatusColors, type Integration } from './integrations';

const actionNames = {
  Connected: 'Configure',
  'Sign-in expired': 'Reconnect',
  'Not connected': 'Connect',
};

export function IntegrationsPanel(props: {
  integrations: Integration[];
  loading: boolean;
}) {
  const { integrations, loading } = props;
  const [dialog, setDialog] = useState<{
    kind: 'setup' | 'disconnect';
    integration: Integration;
  } | null>(null);
  const toast = useToast();
  const disconnect = useChange(disconnectIntegration, (_, { name }) =>
    toast.show({ title: `${name} disconnected` }),
  );
  const closeDialog = () => setDialog(null);
  const connected = integrations.filter(({ status }) => status === 'Connected');

  const columns: TableColumn<Integration>[] = [
    {
      key: 'name',
      title: 'Service',
      detail: ({ purpose }) => purpose,
      detailMono: false,
    },
    { key: 'lastSync', title: 'Last sync', width: 124 },
    {
      key: 'status',
      title: 'Status',
      width: 156,
      render: ({ status }) => (
        <Badge status={integrationStatusColors[status]}>{status}</Badge>
      ),
    },
    {
      key: 'actions',
      title: 'Actions',
      hideTitle: true,
      width: 124,
      render: (integration) => (
        <Button
          aria-label={`${actionNames[integration.status]} ${integration.name}`}
          onClick={() => setDialog({ kind: 'setup', integration })}
        >
          {actionNames[integration.status]}
        </Button>
      ),
    },
  ];

  return (
    <Panel
      title="Integrations"
      extra={
        !loading && `${connected.length} of ${integrations.length} connected`
      }
      flush
    >
      <Table
        label="Integrations"
        columns={columns}
        data={integrations}
        loading={loading}
        loadingRows={6}
        rowKey={({ id }) => id}
      />

      {dialog?.kind === 'setup' && (
        <IntegrationModal
          integration={dialog.integration}
          onClose={closeDialog}
          onDisconnect={() => setDialog({ ...dialog, kind: 'disconnect' })}
        />
      )}
      {dialog?.kind === 'disconnect' && (
        <ConfirmDialog
          open
          onClose={closeDialog}
          onConfirm={() =>
            disconnect.run(dialog.integration, { onSuccess: closeDialog })
          }
          confirmLoading={disconnect.isSaving}
          title={`Disconnect ${dialog.integration.name}`}
          description={dialog.integration.address}
          warning={{
            title: 'Data stops syncing at once',
            description: 'What was synced before stays in both places.',
          }}
          confirmLabel="Disconnect"
        />
      )}
    </Panel>
  );
}

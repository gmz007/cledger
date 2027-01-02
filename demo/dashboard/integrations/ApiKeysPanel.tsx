import { useState } from 'react';
import {
  Badge,
  Button,
  ConfirmDialog,
  DropdownMenu,
  Panel,
  Table,
  useToast,
  type TableColumn,
} from 'cledger';
import { revokeApiKey, rotateApiKey } from '../api/integrations';
import { useChange } from '../../shared/useChange';
import { formatDate } from '../../shared/dates';
import {
  keyStatusColors,
  statusOfKey,
  type ApiKey,
  type CreatedApiKey,
} from './apiKeys';
import { CreateKeyModal } from './CreateKeyModal';
import { KeySecretModal } from './KeySecretModal';

type OpenDialog =
  | { kind: 'create' }
  | { kind: 'secret'; created: CreatedApiKey }
  | { kind: 'rotate' | 'revoke'; key: ApiKey };

export function ApiKeysPanel(props: { apiKeys: ApiKey[]; loading: boolean }) {
  const { apiKeys, loading } = props;
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const toast = useToast();
  const revoke = useChange(revokeApiKey, (_, { name }) =>
    toast.show({ title: `${name} revoked` }),
  );
  const rotate = useChange(rotateApiKey);
  const closeDialog = () => setDialog(null);
  const showSecret = (created: CreatedApiKey) =>
    setDialog({ kind: 'secret', created });

  const columns: TableColumn<ApiKey>[] = [
    {
      key: 'name',
      title: 'Name',
      detail: ({ prefix, createdBy }) => `${prefix}… · ${createdBy}`,
    },
    {
      key: 'scopes',
      title: 'Permissions',
      mono: true,
      width: 148,
      render: ({ scopes }) => (
        <div className="cell-lines">
          {scopes.map((scope) => (
            <div key={scope}>{scope}</div>
          ))}
        </div>
      ),
    },
    { key: 'lastUsed', title: 'Last used', mono: true, width: 124 },
    {
      key: 'validUntil',
      title: 'Valid until',
      mono: true,
      width: 124,
      render: ({ revoked, expires }) => {
        const end = revoked ?? expires;
        return end ? formatDate(end) : 'No end date';
      },
    },
    {
      key: 'status',
      title: 'Status',
      width: 120,
      render: (key) => {
        const status = statusOfKey(key);
        return <Badge status={keyStatusColors[status]}>{status}</Badge>;
      },
    },
    {
      key: 'actions',
      title: 'Actions',
      hideTitle: true,
      width: 60,
      render: (key) =>
        !key.revoked && (
          <DropdownMenu
            align="end"
            trigger={
              <Button variant="text" aria-label={`Actions for ${key.name}`}>
                ⋯
              </Button>
            }
            items={[
              {
                label: 'Rotate',
                onClick: () => setDialog({ kind: 'rotate', key }),
              },
              {
                label: 'Revoke',
                destructive: true,
                onClick: () => setDialog({ kind: 'revoke', key }),
              },
            ]}
          />
        ),
    },
  ];

  return (
    <Panel
      title="API keys"
      extra={
        <Button
          variant="primary"
          disabled={loading}
          onClick={() => setDialog({ kind: 'create' })}
        >
          Create key
        </Button>
      }
      flush
    >
      <Table
        label="API keys"
        columns={columns}
        data={apiKeys}
        loading={loading}
        loadingRows={5}
        rowKey={({ prefix }) => prefix}
        empty="No keys yet. Keys that can use the API appear here."
      />

      {dialog?.kind === 'create' && (
        <CreateKeyModal onClose={closeDialog} onCreated={showSecret} />
      )}
      {dialog?.kind === 'secret' && (
        <KeySecretModal created={dialog.created} onClose={closeDialog} />
      )}
      {dialog?.kind === 'rotate' && (
        <ConfirmDialog
          open
          onClose={closeDialog}
          onConfirm={() => rotate.run(dialog.key, { onSuccess: showSecret })}
          confirmLoading={rotate.isSaving}
          title="Rotate API key"
          description={`${dialog.key.prefix}… · ${dialog.key.name}`}
          warning={{
            title: 'The old key stops working after tomorrow',
            description:
              'A new key takes its place, with the same name and permissions.',
          }}
          confirmLabel="Rotate key"
        />
      )}
      {dialog?.kind === 'revoke' && (
        <ConfirmDialog
          open
          onClose={closeDialog}
          onConfirm={() => revoke.run(dialog.key, { onSuccess: closeDialog })}
          confirmLoading={revoke.isSaving}
          title="Revoke API key"
          description={`${dialog.key.prefix}… · ${dialog.key.name}`}
          warning={{
            title: 'Requests with this key stop working at once',
            description: 'To change keys without a break, rotate it instead.',
          }}
          confirmLabel="Revoke key"
        />
      )}
    </Panel>
  );
}

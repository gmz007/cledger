import { useState } from 'react';
import {
  Button,
  ConfirmDialog,
  Panel,
  Table,
  useToast,
  type TableColumn,
} from 'cledger';
import { revokeApiKey } from '../api/api';
import { useChange } from '../api/useChange';
import type { ApiKey } from './settings';

export function ApiKeysPanel({ apiKeys }: { apiKeys: ApiKey[] }) {
  const [revoking, setRevoking] = useState<ApiKey | null>(null);
  const toast = useToast();
  const revoke = useChange(revokeApiKey, (_, { name }) =>
    toast.show({ title: `${name} revoked` }),
  );

  const columns: TableColumn<ApiKey>[] = [
    {
      key: 'name',
      title: 'Name',
      width: '30%',
      detail: (key) => `${key.prefix}…`,
    },
    { key: 'scopes', title: 'Scopes', mono: true },
    { key: 'lastUsed', title: 'Last used', width: 132 },
    {
      key: 'actions',
      title: 'Actions',
      hideTitle: true,
      width: 108,
      render: (key) => (
        <Button
          variant="destructive"
          aria-label={`Revoke ${key.name}`}
          onClick={() => setRevoking(key)}
        >
          Revoke
        </Button>
      ),
    },
  ];

  return (
    <Panel title="API keys" extra="Secrets are shown once at creation" flush>
      <Table
        label="API keys"
        columns={columns}
        data={apiKeys}
        rowKey={(key) => key.prefix}
        empty="No active keys. Keys that can use the API appear here."
      />
      {revoking && (
        <ConfirmDialog
          open
          onClose={() => setRevoking(null)}
          onConfirm={() =>
            revoke.mutate(revoking, { onSuccess: () => setRevoking(null) })
          }
          confirmLoading={revoke.isPending}
          title="Revoke API key"
          description={`${revoking.prefix}… · ${revoking.name}`}
          warning={{
            title: 'Requests with this key stop working at once',
            description: 'Create a new key to connect the integration again.',
          }}
          confirmLabel="Revoke key"
        />
      )}
    </Panel>
  );
}

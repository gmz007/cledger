import { useState } from 'react';
import {
  Button,
  ConfirmDialog,
  DropdownMenu,
  Panel,
  Table,
  useToast,
  type TableColumn,
} from 'cledger';
import { deleteWebhook } from '../api/integrations';
import { useChange } from '../../shared/useChange';
import { countOf, formatCount } from '../../shared/format';
import { DeliveryLog } from './DeliveryLog';
import { WebhookModal } from './WebhookModal';
import type { Webhook } from './webhooks';

type OpenDialog =
  { kind: 'add' } | { kind: 'edit' | 'log' | 'delete'; webhook: Webhook };

export function WebhooksPanel(props: {
  webhooks: Webhook[];
  loading: boolean;
}) {
  const { webhooks, loading } = props;
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const toast = useToast();
  const remove = useChange(deleteWebhook, () =>
    toast.show({ title: 'Webhook deleted' }),
  );
  const closeDialog = () => setDialog(null);

  const columns: TableColumn<Webhook>[] = [
    {
      key: 'url',
      title: 'Address',
      mono: true,
      onClick: (webhook) => setDialog({ kind: 'log', webhook }),
      detail: ({ events }) => countOf(events.length, 'event'),
    },
    {
      key: 'sent',
      title: 'Sent 24h',
      mono: true,
      width: 100,
      render: ({ sent }) => formatCount(sent),
    },
    {
      key: 'delivered',
      title: 'Delivered',
      mono: true,
      width: 108,
      render: ({ sent, failed }) =>
        sent > 0 && `${Math.round((1 - failed / sent) * 1000) / 10}%`,
    },
    {
      key: 'failed',
      title: 'Failed',
      mono: true,
      width: 84,
      render: ({ failed }) => (
        <span className={failed > 0 ? 'urgent' : undefined}>{failed}</span>
      ),
    },
    {
      key: 'actions',
      title: 'Actions',
      hideTitle: true,
      width: 60,
      render: (webhook) => (
        <DropdownMenu
          align="end"
          trigger={
            <Button variant="text" aria-label={`Actions for ${webhook.url}`}>
              ⋯
            </Button>
          }
          items={[
            {
              label: 'Open delivery log',
              onClick: () => setDialog({ kind: 'log', webhook }),
            },
            {
              label: 'Edit',
              onClick: () => setDialog({ kind: 'edit', webhook }),
            },
            { type: 'divider' },
            {
              label: 'Delete webhook',
              destructive: true,
              onClick: () => setDialog({ kind: 'delete', webhook }),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <Panel
      title="Webhooks"
      extra={
        <Button disabled={loading} onClick={() => setDialog({ kind: 'add' })}>
          Add webhook
        </Button>
      }
      flush
    >
      <Table
        label="Webhooks"
        columns={columns}
        data={webhooks}
        loading={loading}
        loadingRows={2}
        rowKey={({ id }) => id}
        empty="No webhooks yet. Addresses that are told about events appear here."
      />

      {dialog?.kind === 'add' && <WebhookModal onClose={closeDialog} />}
      {dialog?.kind === 'edit' && (
        <WebhookModal webhook={dialog.webhook} onClose={closeDialog} />
      )}
      {dialog?.kind === 'log' && (
        <DeliveryLog webhook={dialog.webhook} onClose={closeDialog} />
      )}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          open
          onClose={closeDialog}
          onConfirm={() =>
            remove.run(dialog.webhook, { onSuccess: closeDialog })
          }
          confirmLoading={remove.isSaving}
          title="Delete webhook"
          description={dialog.webhook.url}
          warning={{
            title: 'This address no longer hears about events',
            description: 'To send events to it again, add it again.',
          }}
          confirmLabel="Delete webhook"
        />
      )}
    </Panel>
  );
}

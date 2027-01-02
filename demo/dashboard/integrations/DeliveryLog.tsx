import {
  Button,
  Drawer,
  ErrorState,
  Table,
  useToast,
  type TableColumn,
} from 'cledger';
import { useLoad } from '../../shared/useLoad';
import {
  getDeliveries,
  resendDelivery,
  testWebhook,
} from '../api/integrations';
import { useChange } from '../../shared/useChange';
import { formatTime } from '../../shared/dates';
import { hasFailed, type Delivery, type Webhook } from './webhooks';

/** The latest events that were sent to a webhook, and what it answered. */
export function DeliveryLog(props: { webhook: Webhook; onClose: () => void }) {
  const { webhook, onClose } = props;
  const deliveries = useLoad(() => getDeliveries(webhook.id), [webhook.id]);
  const toast = useToast();
  const resend = useChange(resendDelivery, (_, { event }) =>
    toast.show({ status: 'success', title: `${event} delivered` }),
  );
  const test = useChange(testWebhook, () =>
    toast.show({ status: 'success', title: 'Test event delivered' }),
  );

  const columns: TableColumn<Delivery>[] = [
    {
      key: 'event',
      title: 'Event',
      mono: true,
      detail: ({ time }) => formatTime(time),
    },
    {
      key: 'status',
      title: 'Answer',
      mono: true,
      width: 92,
      render: (delivery) => (
        <span className={hasFailed(delivery) ? 'urgent' : undefined}>
          {delivery.status}
        </span>
      ),
    },
    {
      key: 'actions',
      title: 'Actions',
      hideTitle: true,
      width: 124,
      render: (delivery) =>
        hasFailed(delivery) && (
          <Button
            aria-label={`Send again: ${delivery.event}`}
            loading={resend.input?.id === delivery.id}
            onClick={() => resend.run(delivery)}
          >
            Send again
          </Button>
        ),
    },
  ];

  return (
    <Drawer
      open
      onClose={onClose}
      title="Delivery log"
      description={webhook.url}
      footer={
        <Button loading={test.isSaving} onClick={() => test.run(webhook)}>
          Send test event
        </Button>
      }
    >
      {deliveries.error ? (
        <ErrorState
          title="Couldn’t load the deliveries"
          description={deliveries.error.message}
          actions={<Button onClick={deliveries.retry}>Try again</Button>}
        />
      ) : (
        <Table
          label="Deliveries"
          columns={columns}
          data={deliveries.data ?? []}
          loading={deliveries.isLoading}
          rowKey={({ id }) => id}
          empty="Nothing sent yet. Send a test event to try the address."
        />
      )}
    </Drawer>
  );
}

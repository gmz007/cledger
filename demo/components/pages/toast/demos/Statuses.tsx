import { Button, useToast } from 'cledger';

export function Statuses() {
  const toast = useToast();

  return (
    <>
      <Button
        onClick={() =>
          toast.show({
            status: 'success',
            title: 'Billing run completed',
            description: '476 invoices issued for 01 Aug 2026 to 31 Aug 2026.',
            meta: '09:04',
            actions: [{ label: 'View statements', onClick: () => {} }],
          })
        }
      >
        Success
      </Button>
      <Button
        onClick={() =>
          toast.show({
            status: 'info',
            title: 'Export queued',
            description: 'Accounts.csv will be emailed to you when ready.',
          })
        }
      >
        Info
      </Button>
      <Button
        onClick={() =>
          toast.show({
            status: 'warning',
            title: 'Support backlog above target',
            description: '237 open tickets against a target of 200.',
          })
        }
      >
        Warning
      </Button>
      <Button
        onClick={() =>
          toast.show({
            status: 'error',
            title: 'Payment retry failed',
            description: 'Waypoint Insurance · INV-24184 · card declined.',
            actions: [
              { label: 'Retry now', onClick: () => {} },
              { label: 'Copy error ID', onClick: () => {} },
            ],
          })
        }
      >
        Error
      </Button>
    </>
  );
}

import { useState } from 'react';
import { Button, ConfirmDialog } from 'cledger';

export function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        Delete account
      </Button>
      <ConfirmDialog
        open={open}
        onClose={close}
        onConfirm={close}
        title="Delete account"
        description="ACC-4471 · Halliwell Freight"
        warning={{
          title: 'This cannot be undone',
          description:
            'Invoices are kept for compliance. Everything else is removed immediately.',
        }}
        impact={{
          title: 'Will be deleted',
          items: [
            { label: 'Provisioned seats', value: 312 },
            { label: 'API keys', value: 4 },
            { label: 'Usage history', value: '18 months' },
          ],
        }}
        confirmText="Halliwell Freight"
        confirmTextLabel="Type the account name to confirm"
        confirmLabel="Delete account"
      />
    </>
  );
}

import { useState } from 'react';
import { Button, ConfirmDialog } from 'cledger';

export function RevokeKey() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Revoke key</Button>
      <ConfirmDialog
        open={open}
        onClose={close}
        onConfirm={close}
        title="Revoke this API key?"
        warning={{
          title: 'Requests that use it start failing immediately',
          description: '2 integrations use it.',
        }}
        confirmLabel="Revoke key"
      />
    </>
  );
}

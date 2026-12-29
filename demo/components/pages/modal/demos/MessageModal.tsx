import { useState } from 'react';
import { Button, Modal } from 'cledger';

export function MessageModal() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Revoke key</Button>
      <Modal
        open={open}
        onClose={close}
        title="Revoke this API key?"
        footer={
          <>
            <Button onClick={close}>Cancel</Button>
            <Button variant="destructive" onClick={close}>
              Revoke key
            </Button>
          </>
        }
      >
        Requests that use it start failing immediately. 2 integrations use it.
      </Modal>
    </>
  );
}

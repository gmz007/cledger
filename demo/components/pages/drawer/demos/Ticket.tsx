import { useState } from 'react';
import { Button, Drawer, Field, Select, Textarea } from 'cledger';

const owners = [
  { value: 'okafor', label: 'J. Okafor' },
  { value: 'sandoval', label: 'R. Sandoval' },
];

export function Ticket() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open ticket</Button>
      <Drawer
        open={open}
        onClose={close}
        description="TKT-20871"
        title="Sign-in fails after certificate rotation"
        footer={
          <>
            <Button onClick={close}>Snooze</Button>
            <Button variant="primary" onClick={close}>
              Reply
            </Button>
          </>
        }
      >
        <p>
          The sign-in certificate was rotated on 28 Aug, and about 40 users on
          the finance team can’t sign in since. Password sign-in still works.
        </p>
        <Field label="Owner">
          <Select options={owners} defaultValue="okafor" />
        </Field>
        <Field label="Reply" help="Sent to the 2 people on this ticket.">
          <Textarea rows={6} />
        </Field>
      </Drawer>
    </>
  );
}

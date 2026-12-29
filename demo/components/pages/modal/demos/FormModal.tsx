import { useState } from 'react';
import { Button, Field, Input, Modal, Select } from 'cledger';

const plans = [
  { value: 'standard', label: 'Standard' },
  { value: 'growth', label: 'Growth' },
  { value: 'enterprise', label: 'Enterprise' },
];

export function FormModal() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState('No change yet');

  return (
    <>
      <Button onClick={() => setOpen(true)}>Change plan</Button>
      <output>{result}</output>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Change plan"
        description="3 accounts · 5,425 seats affected"
        footer={
          <>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" form="change-plan" variant="primary">
              Change plan
            </Button>
          </>
        }
      >
        <form
          id="change-plan"
          onSubmit={(event) => {
            event.preventDefault();
            const values = new FormData(event.currentTarget);
            setResult(`Changed to ${values.get('plan')}`);
            setOpen(false);
          }}
        >
          <Field
            label="New plan"
            help="Prorated charges appear on the following invoice."
          >
            <Select name="plan" options={plans} defaultValue="enterprise" />
          </Field>
          <Field label="Reason (internal)">
            <Input
              name="reason"
              placeholder="Optional note for the audit log"
            />
          </Field>
        </form>
      </Modal>
    </>
  );
}

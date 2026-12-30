import { useState } from 'react';
import { Banner, Button, Field, Modal, Select, useToast } from 'cledger';
import { saveAuditRetention } from '../data/auditLog';
import { useChange } from '../data/useChange';

const retentionOptions = [12, 24, 36, 84].map((months) => ({
  value: String(months),
  label: `${months} months`,
}));

/** For how long the audit log keeps its events. */
export function RetentionModal(props: { saved: number; onClose: () => void }) {
  const { saved, onClose } = props;
  const [months, setMonths] = useState(String(saved));
  const toast = useToast();
  const save = useChange(saveAuditRetention, (_, kept) =>
    toast.show({
      status: 'success',
      title: `Events are kept for ${kept} months`,
    }),
  );

  return (
    <Modal
      open
      onClose={onClose}
      title="Configure retention"
      description="Applies to every event in the audit log"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant="primary"
            disabled={Number(months) === saved}
            loading={save.isPending}
            onClick={() => save.mutate(Number(months), { onSuccess: onClose })}
          >
            Save
          </Button>
        </>
      }
    >
      <div className="stack">
        <Field label="Keep events for">
          <Select
            options={retentionOptions}
            value={months}
            onChange={setMonths}
          />
        </Field>
        {Number(months) < saved && (
          <Banner
            status="warning"
            title={`Events older than ${months} months will be deleted`}
            description="This happens tonight and can’t be undone. Export them first if you still need them."
          />
        )}
      </div>
    </Modal>
  );
}

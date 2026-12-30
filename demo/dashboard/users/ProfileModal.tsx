import { useState } from 'react';
import {
  Button,
  DescriptionList,
  Field,
  Input,
  Modal,
  Select,
  useToast,
} from 'cledger';
import { saveProfile } from '../api/members';
import { useChange } from '../../shared/useChange';
import { officeOptions, type Member } from './members';

export function ProfileModal(props: { user: Member; onClose: () => void }) {
  const { user, onClose } = props;
  const [job, setJob] = useState(user.job);
  const [office, setOffice] = useState(user.office);
  const isChanged = job.trim() !== user.job || office !== user.office;
  const toast = useToast();
  const save = useChange(saveProfile, () =>
    toast.show({ status: 'success', title: 'Profile saved' }),
  );

  return (
    <Modal
      open
      onClose={onClose}
      title="Profile"
      description="Your name and email come from the member directory"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            form="profile"
            variant="primary"
            disabled={!isChanged}
            loading={save.isSaving}
          >
            Save profile
          </Button>
        </>
      }
    >
      <form
        id="profile"
        onSubmit={(event) => {
          event.preventDefault();
          save.run({ job: job.trim(), office }, { onSuccess: onClose });
        }}
      >
        <DescriptionList
          layout="rows"
          items={[
            { label: 'Name', value: user.name },
            { label: 'Email', value: user.email, mono: true },
            { label: 'Role', value: user.role },
          ]}
        />
        <div className="field-pair">
          <Field label="Job">
            <Input
              value={job}
              onChange={(event) => setJob(event.target.value)}
            />
          </Field>
          <Field label="Office">
            <Select
              options={officeOptions}
              value={office}
              onChange={setOffice}
            />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

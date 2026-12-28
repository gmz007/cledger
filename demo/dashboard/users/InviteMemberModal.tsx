import { useState } from 'react';
import { Button, Field, Input, Modal, Select } from 'cledger';
import { roleOptions, roles, type Member, type Role } from './members';

export function InviteMemberModal(props: {
  members: Member[];
  onClose: () => void;
  onInvite: (member: Member) => void;
}) {
  const { members, onClose, onInvite } = props;
  const [name, setName] = useState('');
  const [emailName, setEmailName] = useState('');
  const [job, setJob] = useState('');
  const [role, setRole] = useState<Role>('Support');
  const [showErrors, setShowErrors] = useState(false);

  const email = `${emailName.trim().toLowerCase()}@meridian.example`;
  const nameError = name.trim() === '' && 'Enter a name.';
  const emailError = !/^[a-z0-9.-]+$/i.test(emailName.trim())
    ? 'Enter the part before the @, such as j.okafor.'
    : members.some((member) => member.email === email) &&
      'Someone already uses this address.';

  return (
    <Modal
      open
      onClose={onClose}
      title="Invite member"
      description="They get an email with a link to sign in"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" form="invite-member" variant="primary">
            Send invitation
          </Button>
        </>
      }
    >
      <form
        id="invite-member"
        onSubmit={(event) => {
          event.preventDefault();
          if (nameError || emailError) {
            setShowErrors(true);
            return;
          }
          onInvite({
            name: name.trim(),
            email,
            job: job.trim(),
            office: '',
            role,
            lastActive: null,
            status: 'Invited',
          });
        }}
      >
        <Field label="Name" required error={showErrors && nameError}>
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <Field
          label="Email"
          required
          help={`${emailName.trim() || 'Name'}@meridian.example`}
          error={showErrors && emailError}
        >
          <Input
            value={emailName}
            onChange={(event) => setEmailName(event.target.value)}
          />
        </Field>
        <div className="field-pair">
          <Field label="Job">
            <Input
              value={job}
              onChange={(event) => setJob(event.target.value)}
            />
          </Field>
          <Field label="Role" help={roles[role].purpose}>
            <Select options={roleOptions} value={role} onChange={setRole} />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

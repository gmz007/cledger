import { useState } from 'react';
import {
  Button,
  Field,
  Input,
  Modal,
  Select,
  useErrorFocus,
  useToast,
} from 'cledger';
import { inviteMember } from '../api/members';
import { fieldError, useChange } from '../../shared/useChange';
import {
  describeScreens,
  roleOptions,
  type Role,
  type RoleScreens,
} from './members';

export function InviteMemberModal(props: {
  roles: RoleScreens;
  onClose: () => void;
  onInvited: () => void;
}) {
  const { roles, onClose, onInvited } = props;
  const [name, setName] = useState('');
  const [emailName, setEmailName] = useState('');
  const [job, setJob] = useState('');
  const [role, setRole] = useState<Role>('Support');
  const [showErrors, setShowErrors] = useState(false);
  const { formRef, focusFirstError } = useErrorFocus();

  const toast = useToast();
  const invite = useChange(inviteMember, (_, member) =>
    toast.show({ status: 'success', title: `${member.name} invited` }),
  );

  const email = `${emailName.trim().toLowerCase()}@meridian.example`;
  const nameError = name.trim() === '' && 'Enter a name.';
  const emailError =
    !/^[a-z0-9.-]+$/i.test(emailName.trim()) &&
    'Enter the part before the @, such as j.okafor.';

  return (
    <Modal
      open
      onClose={onClose}
      title="Invite member"
      description="They get an email with a link to sign in"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            form="invite-member"
            variant="primary"
            loading={invite.isSaving}
          >
            Send invitation
          </Button>
        </>
      }
    >
      <form
        ref={formRef}
        id="invite-member"
        onSubmit={(event) => {
          event.preventDefault();
          if (nameError || emailError) {
            setShowErrors(true);
            focusFirstError();
            return;
          }
          invite.run(
            { name: name.trim(), email, job: job.trim(), role },
            { onSuccess: onInvited, onError: focusFirstError },
          );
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
          error={(showErrors && emailError) || fieldError(invite.error)}
        >
          <Input
            value={emailName}
            onChange={(event) => {
              setEmailName(event.target.value);
              // Whether the new address is taken shows when it is sent.
              if (invite.error) invite.reset();
            }}
          />
        </Field>
        <div className="field-pair">
          <Field label="Job">
            <Input
              value={job}
              onChange={(event) => setJob(event.target.value)}
            />
          </Field>
          <Field label="Role" help={describeScreens(roles[role])}>
            <Select options={roleOptions} value={role} onChange={setRole} />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

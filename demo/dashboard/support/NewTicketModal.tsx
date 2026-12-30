import { useState } from 'react';
import {
  Button,
  Combobox,
  Field,
  Input,
  Modal,
  Select,
  Textarea,
  useErrorFocus,
  useToast,
} from 'cledger';
import type { Account } from '../accounts/accounts';
import { addTicket } from '../api/tickets';
import { useChange } from '../../shared/useChange';
import { openScreen } from '../screens';
import { priorityOptions, type Priority } from './tickets';

export function NewTicketModal(props: {
  accounts: Pick<Account, 'id' | 'name'>[];
  onClose: () => void;
}) {
  const { accounts, onClose } = props;
  const [accountId, setAccountId] = useState<string | null>(null);
  const [subject, setSubject] = useState('');
  const [priority, setPriority] = useState<Priority>('Normal');
  const [text, setText] = useState('');
  const [showErrors, setShowErrors] = useState(false);
  const { formRef, focusFirstError } = useErrorFocus();

  const toast = useToast();
  const add = useChange(addTicket, ({ id, assignee }) =>
    toast.show({
      status: 'success',
      title: `${id} created`,
      description: assignee
        ? `Assigned to ${assignee}.`
        : 'Nobody is assigned yet.',
      actions: [
        { label: 'Open ticket', onClick: () => openScreen('support', id) },
      ],
    }),
  );

  const accountError = accountId === null && 'Choose the account it is about.';
  const subjectError =
    subject.trim() === '' && 'Say in a few words what it is about.';
  const textError = text.trim() === '' && 'Enter what the customer said.';

  return (
    <Modal
      open
      onClose={onClose}
      title="New ticket"
      description="For a question that came in by phone or email"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            form="new-ticket"
            variant="primary"
            loading={add.isSaving}
          >
            Create ticket
          </Button>
        </>
      }
    >
      <form
        ref={formRef}
        id="new-ticket"
        onSubmit={(event) => {
          event.preventDefault();
          if (accountId === null || subjectError || textError) {
            setShowErrors(true);
            focusFirstError();
            return;
          }
          add.run(
            { accountId, subject: subject.trim(), priority, text: text.trim() },
            { onSuccess: onClose },
          );
        }}
      >
        <div className="field-pair">
          <Field label="Account" required error={showErrors && accountError}>
            <Combobox
              options={accounts.map(({ id, name }) => ({
                value: id,
                label: name,
                detail: id,
              }))}
              value={accountId}
              placeholder="Find by name or ID"
              onChange={setAccountId}
            />
          </Field>
          <Field label="Priority">
            <Select
              options={priorityOptions}
              value={priority}
              onChange={setPriority}
            />
          </Field>
        </div>
        <Field label="Subject" required error={showErrors && subjectError}>
          <Input
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
          />
        </Field>
        <Field label="Description" required error={showErrors && textError}>
          <Textarea
            rows={5}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </Field>
      </form>
    </Modal>
  );
}

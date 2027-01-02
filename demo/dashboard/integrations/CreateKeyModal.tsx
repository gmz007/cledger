import { useState } from 'react';
import { Button, Field, Input, Modal, Select, useErrorFocus } from 'cledger';
import { createApiKey } from '../api/integrations';
import { fieldError, useChange } from '../../shared/useChange';
import { formatDate } from '../../shared/dates';
import { toOptions } from '../../shared/toOptions';
import {
  expiryAfter,
  lifetimeOptions,
  scopes,
  type CreatedApiKey,
  type Scope,
} from './apiKeys';
import { CheckboxList } from '../../shared/CheckboxList';

export function CreateKeyModal(props: {
  onClose: () => void;
  onCreated: (created: CreatedApiKey) => void;
}) {
  const { onClose, onCreated } = props;
  const [name, setName] = useState('');
  const [chosen, setChosen] = useState<Scope[]>([]);
  const [lifetime, setLifetime] = useState('90');
  const [showErrors, setShowErrors] = useState(false);
  const { formRef, focusFirstError } = useErrorFocus();
  const create = useChange(createApiKey);

  const expires = expiryAfter(lifetime);
  const nameError =
    name.trim() === '' && 'Enter a name, such as the system that uses it.';
  const scopesError = chosen.length === 0 && 'Choose at least one permission.';

  return (
    <Modal
      open
      onClose={onClose}
      title="Create API key"
      description="For a system that reads or changes data in this workspace"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            form="create-key"
            variant="primary"
            loading={create.isSaving}
          >
            Create key
          </Button>
        </>
      }
    >
      <form
        ref={formRef}
        id="create-key"
        onSubmit={(event) => {
          event.preventDefault();
          if (nameError || scopesError) {
            setShowErrors(true);
            focusFirstError();
            return;
          }
          create.run(
            { name: name.trim(), scopes: chosen, expires },
            { onSuccess: onCreated, onError: focusFirstError },
          );
        }}
      >
        <Field
          label="Name"
          required
          error={(showErrors && nameError) || fieldError(create.error)}
        >
          <Input
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              // Whether the new name is taken shows when it is saved.
              if (create.error) create.reset();
            }}
          />
        </Field>
        <CheckboxList
          label="Permissions"
          options={toOptions([...scopes])}
          values={chosen}
          onChange={setChosen}
          error={showErrors && scopesError}
        />
        <Field
          label="Valid for"
          help={
            expires
              ? `Stops working after ${formatDate(expires)}.`
              : 'Works until someone revokes it.'
          }
        >
          <Select
            options={lifetimeOptions}
            value={lifetime}
            onChange={setLifetime}
          />
        </Field>
      </form>
    </Modal>
  );
}

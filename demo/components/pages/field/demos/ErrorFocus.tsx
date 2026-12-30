import { useState } from 'react';
import { Button, Field, Input, Select, useErrorFocus } from 'cledger';

const permissions = [
  { value: 'read', label: 'Read' },
  { value: 'write', label: 'Read and write' },
];

export function ErrorFocus() {
  const [name, setName] = useState('');
  const [permission, setPermission] = useState<string | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const { formRef, focusFirstError } = useErrorFocus();
  const isValid = name !== '' && permission !== null;

  return (
    <form
      ref={formRef}
      onSubmit={(event) => {
        event.preventDefault();
        setShowErrors(!isValid);
        if (!isValid) focusFirstError();
      }}
    >
      <Field
        label="Key name"
        required
        error={showErrors && name === '' && 'Enter a name.'}
      >
        <Input value={name} onChange={(event) => setName(event.target.value)} />
      </Field>
      <Field
        label="Permission"
        required
        error={showErrors && permission === null && 'Choose a permission.'}
      >
        <Select
          options={permissions}
          value={permission}
          onChange={setPermission}
        />
      </Field>
      <Button type="submit" variant="primary">
        Create key
      </Button>
    </form>
  );
}

import { useState } from 'react';
import { Button, Field, Input } from 'cledger';

export function Validation() {
  const [email, setEmail] = useState('ops@meridian');
  const [checked, setChecked] = useState(false);
  const isValid = /^\S+@\S+\.\S+$/.test(email);

  return (
    <>
      <Field
        label="Recovery contact"
        help="Gets a message if sign-in stops working."
        error={checked && !isValid && 'Enter a full email address.'}
      >
        <Input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          onBlur={() => setChecked(true)}
        />
      </Field>
      <Button variant="primary" disabled={checked && !isValid}>
        Save changes
      </Button>
    </>
  );
}

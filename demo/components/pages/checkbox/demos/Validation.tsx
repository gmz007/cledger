import { useState } from 'react';
import { Button, Checkbox } from 'cledger';

export function Validation() {
  const [accepted, setAccepted] = useState(false);
  const [checked, setChecked] = useState(false);

  return (
    <>
      <Checkbox
        checked={accepted}
        onChange={(event) => setAccepted(event.target.checked)}
        error={checked && !accepted && 'Accept the terms to continue.'}
      >
        I accept the terms
      </Checkbox>
      <Button variant="primary" onClick={() => setChecked(true)}>
        Continue
      </Button>
    </>
  );
}

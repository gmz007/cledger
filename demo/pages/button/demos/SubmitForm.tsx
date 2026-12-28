import { useState } from 'react';
import { Button } from 'cledger';

export function SubmitForm() {
  const [saves, setSaves] = useState(0);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setSaves(saves + 1);
      }}
    >
      <Button onClick={() => setSaves(0)}>Reset</Button>
      <Button type="submit" variant="primary">
        Save changes
      </Button>
      <output>Saved: {saves}</output>
    </form>
  );
}

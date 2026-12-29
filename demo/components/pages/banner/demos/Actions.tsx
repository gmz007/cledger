import { useState } from 'react';
import { Banner, Button } from 'cledger';

export function Actions() {
  const [failed, setFailed] = useState(false);

  if (!failed) {
    return <Button onClick={() => setFailed(true)}>Save with errors</Button>;
  }
  return (
    <Banner
      status="error"
      title="3 fields need attention before this can be saved"
      description="Metadata URL, session lifetime and the recovery contact."
      actions={
        <Button onClick={() => setFailed(false)}>Discard changes</Button>
      }
    />
  );
}

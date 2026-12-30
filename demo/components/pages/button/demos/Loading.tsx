import { useState } from 'react';
import { Button } from 'cledger';

export function Loading() {
  const [saving, setSaving] = useState(false);

  function save() {
    setSaving(true);
    // Stands in for a request.
    setTimeout(() => setSaving(false), 2000);
  }

  return (
    <Button variant="primary" loading={saving} onClick={save}>
      Save changes
    </Button>
  );
}

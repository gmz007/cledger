import { useState } from 'react';
import { Button, DropdownMenu } from 'cledger';

export function Actions() {
  const [result, setResult] = useState('Nothing chosen yet');

  return (
    <>
      <DropdownMenu
        trigger={<Button>Actions&ensp;▾</Button>}
        items={[
          { label: 'Change plan', onClick: () => setResult('Change plan') },
          { label: 'Reassign owner', onClick: () => setResult('Reassign') },
          { label: 'Merge accounts', onClick: () => {}, disabled: true },
          { type: 'divider' },
          {
            label: 'Suspend',
            onClick: () => setResult('Suspend'),
            destructive: true,
          },
        ]}
      />
      <output>{result}</output>
    </>
  );
}

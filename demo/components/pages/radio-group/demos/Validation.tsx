import { useState } from 'react';
import { Button, Field, RadioGroup } from 'cledger';

const regions = [
  { value: 'eu', label: 'EU West (Dublin)' },
  { value: 'us', label: 'US East (Virginia)' },
];

export function Validation() {
  const [region, setRegion] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  return (
    <>
      <Field
        label="Data region"
        required
        error={checked && !region && 'Choose where to store the data.'}
      >
        <RadioGroup options={regions} value={region} onChange={setRegion} />
      </Field>
      <Button variant="primary" onClick={() => setChecked(true)}>
        Continue
      </Button>
    </>
  );
}

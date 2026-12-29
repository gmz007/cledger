import { useState } from 'react';
import { Field, Select } from 'cledger';

const plans = [
  { value: 'standard', label: 'Standard' },
  { value: 'growth', label: 'Growth' },
  { value: 'enterprise', label: 'Enterprise' },
];

export function Basic() {
  const [plan, setPlan] = useState('growth');

  return (
    <Field label="Plan" help={`Selected value: ${plan}`}>
      <Select options={plans} value={plan} onChange={setPlan} />
    </Field>
  );
}

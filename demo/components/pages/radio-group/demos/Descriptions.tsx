import { useState } from 'react';
import { Field, RadioGroup } from 'cledger';

const plans = [
  {
    value: 'standard',
    label: 'Standard',
    help: 'Checklists, photos and reports. $7 a seat each month.',
  },
  {
    value: 'growth',
    label: 'Growth',
    help: 'Adds schedules, dashboards and the API. $9 a seat.',
  },
  {
    value: 'enterprise',
    label: 'Enterprise',
    help: 'Adds single sign-on and audit exports. $14 a seat.',
  },
];

export function Descriptions() {
  const [plan, setPlan] = useState('growth');

  return (
    <Field label="Plan">
      <RadioGroup options={plans} value={plan} onChange={setPlan} />
    </Field>
  );
}

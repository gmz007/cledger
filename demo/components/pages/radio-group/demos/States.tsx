import { Field, RadioGroup } from 'cledger';

const roles = [
  { value: 'admin', label: 'Administrator', disabled: true },
  { value: 'finance', label: 'Finance' },
  { value: 'support', label: 'Support' },
];

const periods = [
  { value: 'month', label: 'Monthly' },
  { value: 'year', label: 'Yearly' },
];

export function States() {
  return (
    <>
      <Field label="Role" help="Only an administrator can add another one.">
        <RadioGroup options={roles} defaultValue="finance" />
      </Field>
      <Field label="Billing period">
        <RadioGroup options={periods} defaultValue="month" disabled />
      </Field>
    </>
  );
}

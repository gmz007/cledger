import { Field, Select } from 'cledger';

const regions = [
  { value: 'eu', label: 'EU West (Dublin)' },
  { value: 'us', label: 'US East (Virginia)' },
  { value: 'ap', label: 'Asia Pacific (Sydney)', disabled: true },
];

export function States() {
  return (
    <>
      <Field label="Region" required error="Choose a region.">
        <Select options={regions} placeholder="Choose a region" />
      </Field>
      <Field label="Backup region">
        <Select options={regions} defaultValue="us" disabled />
      </Field>
    </>
  );
}

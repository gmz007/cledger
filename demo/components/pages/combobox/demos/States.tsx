import { Combobox, Field } from 'cledger';

const suppliers = [
  { value: 'pell', label: 'Pell Packaging' },
  { value: 'harrow', label: 'Harrow Supplies' },
  { value: 'union', label: 'Union Paper', disabled: true },
];

export function States() {
  return (
    <>
      <Field label="Supplier" error="Choose a supplier." required>
        <Combobox options={suppliers} placeholder="Find a supplier" />
      </Field>
      <Field label="Backup supplier">
        <Combobox options={suppliers} defaultValue="harrow" disabled />
      </Field>
    </>
  );
}

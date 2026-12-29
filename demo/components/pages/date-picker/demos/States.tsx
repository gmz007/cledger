import { DatePicker, DateRangePicker, Field } from 'cledger';

export function States() {
  return (
    <>
      <Field label="Due date" required error="Choose when the invoice is due.">
        <DatePicker required />
      </Field>
      <Field label="Contract">
        <DateRangePicker
          defaultValue={{ from: '2025-10-01', to: '2026-09-30' }}
          disabled
        />
      </Field>
    </>
  );
}

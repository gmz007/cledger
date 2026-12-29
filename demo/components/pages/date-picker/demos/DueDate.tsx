import { useState } from 'react';
import { DatePicker, Field } from 'cledger';

export function DueDate() {
  const [due, setDue] = useState<string | null>('2026-09-12');

  return (
    <Field label="Due date" help={`Selected value: ${due ?? 'none'}`}>
      <DatePicker value={due} min="2026-09-02" onChange={setDue} />
    </Field>
  );
}

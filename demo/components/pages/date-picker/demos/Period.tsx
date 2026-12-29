import { useState } from 'react';
import { DateRangePicker, Field, type DateRange } from 'cledger';

export function Period() {
  const [period, setPeriod] = useState<DateRange | null>({
    from: '2026-08-18',
    to: '2026-09-09',
  });

  return (
    <Field
      label="Period"
      help={
        period
          ? `Selected value: ${period.from} to ${period.to}`
          : 'Selected value: none'
      }
    >
      <DateRangePicker value={period} onChange={setPeriod} />
    </Field>
  );
}

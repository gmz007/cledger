import { useState } from 'react';
import { Button, Steps } from 'cledger';

const labels = [
  'What happened',
  'Damaged items',
  'Photos and receipts',
  'Check and send',
];

export function Form() {
  const [current, setCurrent] = useState(2);

  return (
    <>
      <Steps
        label="Steps of the claim"
        items={labels.map((label, index) => ({
          label,
          // Only the steps before this one can be opened.
          href: index + 1 < current ? `#step-${index + 1}` : undefined,
        }))}
        current={current}
        onNavigate={(href) => setCurrent(Number(href.split('-')[1]))}
      />
      <Button
        disabled={current === labels.length}
        onClick={() => setCurrent(current + 1)}
      >
        Continue
      </Button>
    </>
  );
}

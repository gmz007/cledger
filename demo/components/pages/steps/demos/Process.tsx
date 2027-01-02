import { Steps } from 'cledger';

export function Process() {
  return (
    <Steps
      label="Progress of the claim"
      items={[
        { label: 'Check' },
        { label: 'Assess' },
        { label: 'Approve' },
        { label: 'Pay', problem: true },
      ]}
      current={4}
    />
  );
}

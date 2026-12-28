import { Input } from 'cledger';

export function Values() {
  return (
    <>
      <Input aria-label="Account ID" mono defaultValue="ACC-4471" />
      <Input
        aria-label="Entity ID"
        mono
        defaultValue="urn:meridian:sp"
        success="Verified"
      />
    </>
  );
}

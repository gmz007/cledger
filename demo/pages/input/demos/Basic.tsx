import { Input } from 'cledger';

export function Basic() {
  return (
    <>
      <Input aria-label="Company" defaultValue="Acme Industries" />
      <Input aria-label="Search accounts" placeholder="Search accounts…" />
      <Input aria-label="Sync interval" value="Every 60 minutes" disabled />
    </>
  );
}

import { Button } from 'cledger';

export function Variants() {
  return (
    <>
      <Button variant="primary">Save changes</Button>
      <Button>Export CSV</Button>
      <Button variant="destructive">Delete account</Button>
      <Button variant="text">Saved views</Button>
    </>
  );
}

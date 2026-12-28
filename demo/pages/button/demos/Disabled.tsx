import { Button } from 'cledger';

export function Disabled() {
  return (
    <>
      <Button variant="primary" disabled>
        Save changes
      </Button>
      <Button disabled>Export CSV</Button>
      <Button variant="destructive" disabled>
        Delete account
      </Button>
      <Button variant="text" disabled>
        Saved views
      </Button>
    </>
  );
}

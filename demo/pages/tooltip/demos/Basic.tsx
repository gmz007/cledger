import { Button, Tooltip } from 'cledger';

export function Basic() {
  return (
    <>
      <Tooltip content="Copies ACC-4471">
        <Button>Copy ID</Button>
      </Tooltip>
      <Tooltip content="Opens the last 30 days" side="right">
        <Button>View usage</Button>
      </Tooltip>
    </>
  );
}

import { Button, EmptyState } from 'cledger';

export function FirstRun() {
  return (
    <EmptyState
      title="No accounts yet"
      actions={
        <>
          <Button>Import CSV</Button>
          <Button variant="primary">Add account</Button>
        </>
      }
    >
      Add your first account, or import an existing book of business from a CSV.
    </EmptyState>
  );
}

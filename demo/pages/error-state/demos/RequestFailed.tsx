import { Button, ErrorState } from 'cledger';

export function RequestFailed() {
  return (
    <ErrorState
      title="Couldn’t load accounts"
      trace="4f19c8ba · 31 Aug 2026 14:02 UTC"
      actions={
        <>
          <Button>Contact support</Button>
          <Button variant="primary">Retry</Button>
        </>
      }
    >
      The request timed out after 30 seconds. Your filters are preserved.
    </ErrorState>
  );
}

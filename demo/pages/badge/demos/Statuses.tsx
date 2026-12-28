import { Badge } from 'cledger';

export function Statuses() {
  return (
    <>
      <Badge status="success">Active</Badge>
      <Badge status="info">Onboarding</Badge>
      <Badge status="warning">Renewal due</Badge>
      <Badge status="error">Suspended</Badge>
      <Badge status="neutral">Archived</Badge>
      <Badge status="draft">Draft</Badge>
    </>
  );
}

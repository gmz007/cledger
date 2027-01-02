import { Timeline } from 'cledger';

export function Empty() {
  return <Timeline items={[]} empty="Nothing since 24 Aug 2026." />;
}

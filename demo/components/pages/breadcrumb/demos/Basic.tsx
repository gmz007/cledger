import { Breadcrumb } from 'cledger';

export function Basic() {
  return (
    <Breadcrumb
      items={[
        { label: 'Workspace' },
        { label: 'Components', href: '#/' },
        { label: 'Breadcrumb' },
      ]}
    />
  );
}

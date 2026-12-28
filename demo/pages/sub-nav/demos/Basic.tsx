import { useState } from 'react';
import { Panel, SubNav } from 'cledger';

const sections = [
  { label: 'General', href: '/settings/general' },
  { label: 'Notifications', href: '/settings/notifications' },
  { label: 'API keys', href: '/settings/api-keys' },
];

export function Basic() {
  // An app would take this from its router.
  const [href, setHref] = useState('/settings/general');
  const section = sections.find((item) => item.href === href)!;

  return (
    <SubNav
      label="Settings"
      items={sections}
      currentHref={href}
      onNavigate={setHref}
    >
      <Panel title={section.label}>The settings of this section go here.</Panel>
    </SubNav>
  );
}

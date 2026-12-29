import { useState } from 'react';
import {
  AppShell,
  Breadcrumb,
  Button,
  DropdownMenu,
  EmptyState,
  PageHeader,
  Panel,
} from 'cledger';
import { accountsIcon, auditIcon, usageIcon } from '../../../../shared/icons';

const navigation = [
  {
    items: [
      { label: 'Accounts', href: '/accounts', icon: accountsIcon },
      { label: 'Usage', href: '/usage', icon: usageIcon },
    ],
  },
  {
    label: 'Admin',
    items: [{ label: 'Audit log', href: '/audit-log', icon: auditIcon }],
  },
];

export function Basic() {
  // An app would take this from its router.
  const [href, setHref] = useState('/accounts');
  const page = navigation
    .flatMap((group) => group.items)
    .find((item) => item.href === href)!;

  return (
    <AppShell
      name="Meridian"
      navigation={navigation}
      currentHref={href}
      onNavigate={setHref}
      breadcrumb={
        <Breadcrumb items={[{ label: 'Workspace' }, { label: page.label }]} />
      }
      tools={
        <DropdownMenu
          align="end"
          trigger={<Button variant="text">A. Whitfield&ensp;▾</Button>}
          items={[
            {
              label: 'Back to the documentation',
              onClick: () => (window.location.hash = '/components/app-shell'),
            },
          ]}
        />
      }
    >
      <PageHeader
        title={page.label}
        description="Narrow the window to collapse the sidebar."
        actions={<Button variant="primary">New record</Button>}
      />
      <Panel>
        <EmptyState
          title={`Nothing in ${page.label} yet`}
          description="The content of the page goes here."
        />
      </Panel>
    </AppShell>
  );
}

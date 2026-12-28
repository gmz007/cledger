import { useEffect, useState } from 'react';
import { AppShell, Breadcrumb, Button, DropdownMenu, useToast } from 'cledger';
import {
  accountsIcon,
  componentsIcon,
  settingsIcon,
  supportIcon,
} from '../ui/icons';
import { initialAccounts } from './accounts/accounts';
import { AccountsScreen } from './accounts/AccountsScreen';
import { currentUser } from './people';
import { initialSettings } from './settings/settings';
import { SettingsScreen } from './settings/SettingsScreen';
import { SupportScreen } from './support/SupportScreen';
import { initialTickets } from './support/tickets';
import './dashboard.scss';

const accountsItem = {
  label: 'Accounts',
  href: '#/dashboard/accounts',
  icon: accountsIcon,
};
const supportItem = {
  label: 'Support queue',
  href: '#/dashboard/support',
  icon: supportIcon,
};
const settingsItem = {
  label: 'Settings',
  href: '#/dashboard/settings',
  icon: settingsIcon,
};

const navigation = [
  { items: [accountsItem, supportItem] },
  { label: 'Admin', items: [settingsItem] },
  {
    label: 'cledger',
    items: [{ label: 'All components', href: '#/', icon: componentsIcon }],
  },
];

/**
 * A small app built from the library. It keeps its records in memory, so
 * changes last until the page is reloaded.
 */
export function Dashboard({ path }: { path: string }) {
  const [accounts, setAccounts] = useState(initialAccounts);
  const [tickets, setTickets] = useState(initialTickets);
  const [settings, setSettings] = useState(initialSettings);
  // Kept here so that it survives a visit to another screen.
  const [settingsDraft, setSettingsDraft] = useState(initialSettings);
  const toast = useToast();

  const page =
    [supportItem, settingsItem].find((item) => item.href === `#${path}`) ??
    accountsItem;

  useEffect(() => {
    document.title = `${page.label} · ${settings.workspaceName}`;
    window.scrollTo(0, 0);
  }, [page, settings.workspaceName]);

  function resetWorkspace() {
    setAccounts(initialAccounts);
    setTickets(initialTickets);
    setSettings(initialSettings);
    setSettingsDraft(initialSettings);
    toast.show({
      title: 'Workspace deleted',
      description: 'The demo starts again with its first records.',
    });
  }

  return (
    <AppShell
      name="Meridian"
      navigation={navigation}
      currentHref={page.href}
      breadcrumb={
        <Breadcrumb
          items={[
            { label: 'Workspace' },
            ...(page === settingsItem ? [{ label: 'Admin' }] : []),
            { label: page.label },
          ]}
        />
      }
      tools={
        <DropdownMenu
          align="end"
          trigger={<Button variant="text">{currentUser} ▾</Button>}
          items={[
            {
              label: 'Workspace settings',
              onClick: () => (window.location.hash = settingsItem.href),
            },
            { type: 'divider' },
            {
              label: 'Leave the demo',
              onClick: () => (window.location.hash = '#/'),
            },
          ]}
        />
      }
    >
      {page === accountsItem && (
        <AccountsScreen accounts={accounts} setAccounts={setAccounts} />
      )}
      {page === supportItem && (
        <SupportScreen tickets={tickets} setTickets={setTickets} />
      )}
      {page === settingsItem && (
        <SettingsScreen
          saved={settings}
          draft={settingsDraft}
          onChange={setSettingsDraft}
          onSave={setSettings}
          onDeleteWorkspace={resetWorkspace}
        />
      )}
    </AppShell>
  );
}

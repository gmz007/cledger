import { useEffect, useRef } from 'react';
import { AppShell, Breadcrumb, Button, DropdownMenu } from 'cledger';
import { componentsIcon } from '../ui/icons';
import { AboutScreen } from './about/AboutScreen';
import { AccountPage } from './accounts/AccountPage';
import { AccountsScreen } from './accounts/AccountsScreen';
import { AuditScreen } from './audit/AuditScreen';
import { BillingScreen } from './billing/BillingScreen';
import { OverviewScreen } from './overview/OverviewScreen';
import {
  adminScreens,
  hrefOf,
  isScreen,
  openScreen,
  replaceAddress,
  screens,
  type ScreenId,
} from './screens';
import { NoAccess } from './session/NoAccess';
import { NotFound } from './session/NotFound';
import { SessionExpired } from './session/SessionExpired';
import { SignIn } from './session/SignIn';
import { sections } from './settings/settings';
import { SettingsScreen } from './settings/SettingsScreen';
import {
  focusLinkAfterChange,
  focusPageIfLost,
  useOnChange,
} from './shared/pageFocus';
import { SupportScreen } from './support/SupportScreen';
import { UsageScreen } from './usage/UsageScreen';
import { canOpen, shortName } from './users/members';
import { UsersScreen } from './users/UsersScreen';
import { useWorkspace } from './workspace';
import './dashboard.scss';

const toItem = (id: ScreenId) => ({ ...screens[id], href: hrefOf(id) });

const navigation = [
  {
    items: (
      ['overview', 'accounts', 'billing', 'usage', 'support'] as const
    ).map(toItem),
  },
  { label: 'Admin', items: adminScreens.map(toItem) },
  {
    label: 'This example',
    items: [
      toItem('about'),
      { label: 'All components', href: '#/', icon: componentsIcon },
    ],
  },
];

/**
 * An app for Meridian, a company that doesn't exist, built from the library.
 * Its address is /dashboard/<screen>/<record>.
 */
export function Dashboard({ path }: { path: string }) {
  const workspace = useWorkspace();
  const { accounts, user, settings, signedIn, signOut } = workspace;

  const [screenName, recordId] = path.split('/').slice(2);
  const requested = screenName || 'overview';
  const account =
    requested === 'accounts'
      ? accounts.find(({ id }) => id === recordId)
      : undefined;
  const isMissingAccount = requested === 'accounts' && recordId && !account;
  const screen = isScreen(requested) && !isMissingAccount ? requested : null;

  const label = screen ? screens[screen].label : 'Not found';
  const isExpired = requested === 'session-expired';
  const title = !signedIn
    ? 'Sign in'
    : isExpired
      ? 'Session expired'
      : (account?.name ?? label);
  useEffect(() => {
    document.title = `${title} · ${settings.workspaceName}`;
  }, [title, settings.workspaceName]);

  // Tickets and invoices open over their list, which stays where it is.
  const isOverlay = screen === 'support' || screen === 'billing';
  useOnChange(isOverlay ? screen : path, startPage);

  // An invoice or a ticket may have been opened from the page of an account.
  const openedFrom = useRef<string>(undefined);
  useEffect(() => {
    if (!(isOverlay && recordId)) {
      openedFrom.current = account && hrefOf('accounts', account.id);
    }
  });
  function closeRecord(list: ScreenId) {
    if (openedFrom.current) {
      focusLinkAfterChange(hrefOf(list, recordId));
      replaceAddress(openedFrom.current);
    } else {
      replaceAddress(hrefOf(list));
    }
  }

  if (!signedIn) return <SignIn workspace={workspace} />;
  if (isExpired) return <SessionExpired workspace={workspace} />;

  function renderScreen() {
    if (!screen) return <NotFound path={path} />;
    if (!canOpen(user, screen)) {
      return <NoAccess screen={screen} workspace={workspace} />;
    }
    switch (screen) {
      case 'overview':
        return <OverviewScreen workspace={workspace} />;
      case 'accounts':
        return account ? (
          <AccountPage
            key={account.id}
            account={account}
            workspace={workspace}
          />
        ) : (
          <AccountsScreen workspace={workspace} />
        );
      case 'billing':
        return (
          <BillingScreen
            workspace={workspace}
            invoiceId={recordId}
            onCloseInvoice={() => closeRecord('billing')}
          />
        );
      case 'usage':
        return <UsageScreen workspace={workspace} />;
      case 'support':
        return (
          <SupportScreen
            workspace={workspace}
            ticketId={recordId}
            onCloseTicket={() => closeRecord('support')}
          />
        );
      case 'users':
        return <UsersScreen workspace={workspace} />;
      case 'audit':
        return <AuditScreen workspace={workspace} />;
      case 'settings':
        return (
          <SettingsScreen
            section={
              sections.find(({ id }) => id === recordId)?.id ?? 'general'
            }
            workspace={workspace}
          />
        );
      case 'about':
        return <AboutScreen workspace={workspace} />;
    }
  }

  const isAdminScreen = screen && adminScreens.includes(screen);

  return (
    <AppShell
      name="Meridian"
      navigation={navigation}
      currentHref={screen ? hrefOf(screen) : undefined}
      breadcrumb={
        <Breadcrumb
          items={[
            { label: 'Workspace' },
            ...(isAdminScreen ? [{ label: 'Admin' }] : []),
            { label, href: screen ? hrefOf(screen) : undefined },
            ...(account ? [{ label: account.name }] : []),
          ]}
        />
      }
      tools={
        <DropdownMenu
          align="end"
          trigger={<Button variant="text">{shortName(user)} ▾</Button>}
          items={[
            {
              label: 'Workspace settings',
              onClick: () => openScreen('settings'),
            },
            { label: 'Sign out', onClick: signOut },
            { type: 'divider' },
            {
              label: 'Leave the example',
              onClick: () => (window.location.hash = '#/'),
            },
          ]}
        />
      }
    >
      {renderScreen()}
    </AppShell>
  );
}

/** Starts a page at its top, for the eye and the keyboard. */
function startPage() {
  window.scrollTo(0, 0);
  focusPageIfLost();
}

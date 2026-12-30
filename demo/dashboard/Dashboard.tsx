import { useEffect, useRef, useState } from 'react';
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from '@tanstack/react-query';
import { AppShell, Breadcrumb, Button, DropdownMenu } from 'cledger';
import { ApiError } from '../shared/apiClient';
import { usePath } from '../shared/usePath';
import { AboutScreen } from './about/AboutScreen';
import { AccountPage } from './accounts/AccountPage';
import { AccountsScreen } from './accounts/AccountsScreen';
import { accountQuery, sessionQuery, signOut } from './api/api';
import { useChange } from './api/useChange';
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
import { sections, type Settings } from './settings/settings';
import { SettingsScreen } from './settings/SettingsScreen';
import {
  focusLinkAfterChange,
  focusPageIfLost,
  useKeepFocus,
  useOnChange,
} from './shared/pageFocus';
import { LoadFailed } from './shared/loading';
import { SupportScreen } from './support/SupportScreen';
import { UsageScreen } from './usage/UsageScreen';
import { canOpen, shortName, type Member } from './users/members';
import { PreferencesModal } from './users/PreferencesModal';
import { ProfileModal } from './users/ProfileModal';
import { UsersScreen } from './users/UsersScreen';
import './dashboard.scss';

const toItem = (id: ScreenId) => ({ ...screens[id], href: hrefOf(id) });

const navigation = [
  {
    items: (
      ['overview', 'accounts', 'billing', 'usage', 'support'] as const
    ).map(toItem),
  },
  { label: 'Admin', items: adminScreens.map(toItem) },
  { label: 'This example', items: [toItem('about')] },
];

/**
 * An app for Meridian, a company that doesn't exist, built from the library.
 * Its address is /<screen>/<record>, and for an account also /<tab>.
 */
export function Dashboard() {
  const [queryClient] = useState(
    // A screen says at once that a request failed, and offers to try again.
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );
  return (
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  );
}

function App() {
  const path = usePath();
  const session = useQuery(sessionQuery);
  const user = session.data?.user;
  const workspace = session.data?.workspace;
  const leave = useChange(signOut);
  const [dialog, setDialog] = useState<'profile' | 'preferences' | null>(null);
  // Kept here so that it survives a visit to another screen.
  const [settingsDraft, setSettingsDraft] = useState<Settings | null>(null);

  const [screenName, recordId, tab] = path.split('/').slice(1);
  const requested = screenName || 'overview';
  const accountId = requested === 'accounts' ? recordId : undefined;
  const { data: account, error: accountError } = useQuery({
    ...accountQuery(accountId ?? ''),
    enabled: Boolean(accountId),
  });
  const isMissingAccount =
    accountError instanceof ApiError && accountError.status === 404;
  const screen = isScreen(requested) && !isMissingAccount ? requested : null;

  const label = screen ? screens[screen].label : 'Not found';
  const isExpired = requested === 'session-expired';
  const title = !user
    ? 'Sign in'
    : isExpired
      ? 'Session expired'
      : (account?.name ?? label);
  useEffect(() => {
    if (workspace) document.title = `${title} · ${workspace.workspaceName}`;
  }, [title, workspace]);

  // Tickets and invoices open over their list, which stays where it is.
  const isOverlay = screen === 'support' || screen === 'billing';
  useOnChange(isOverlay ? screen : `${requested}/${recordId}`, startPage);
  useKeepFocus();

  // An invoice or a ticket may have been opened from the page of an account.
  const openedFrom = useRef<string>(undefined);
  useEffect(() => {
    if (!(isOverlay && recordId)) {
      openedFrom.current = accountId && `#${path}`;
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

  if (workspace && !user) {
    return <SignIn workspace={workspace} />;
  }
  if (workspace && user && isExpired) {
    return <SessionExpired user={user} timeout={workspace.sessionTimeout} />;
  }

  function renderScreen(user: Member) {
    if (!screen) return <NotFound path={path} />;
    if (!canOpen(user, screen)) {
      return <NoAccess screen={screen} user={user} />;
    }
    switch (screen) {
      case 'overview':
        return <OverviewScreen user={user} />;
      case 'accounts':
        return accountId ? (
          <AccountPage
            key={accountId}
            accountId={accountId}
            tab={tab}
            user={user}
          />
        ) : (
          <AccountsScreen user={user} />
        );
      case 'billing':
        return (
          <BillingScreen
            user={user}
            invoiceId={recordId}
            onCloseInvoice={() => closeRecord('billing')}
          />
        );
      case 'usage':
        return <UsageScreen user={user} />;
      case 'support':
        return (
          <SupportScreen
            user={user}
            ticketId={recordId}
            onCloseTicket={() => closeRecord('support')}
          />
        );
      case 'users':
        return <UsersScreen user={user} />;
      case 'audit':
        return <AuditScreen />;
      case 'settings':
        return (
          <SettingsScreen
            section={
              sections.find(({ id }) => id === recordId)?.id ?? 'general'
            }
            draft={settingsDraft}
            onDraftChange={setSettingsDraft}
          />
        );
      case 'about':
        return <AboutScreen />;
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
            ...(accountId && !isMissingAccount
              ? [{ label: account?.name ?? accountId }]
              : []),
          ]}
        />
      }
      tools={
        user && (
          <DropdownMenu
            align="end"
            trigger={
              <Button variant="text" loading={leave.isPending}>
                {shortName(user)}&ensp;▾
              </Button>
            }
            items={[
              { label: 'Profile', onClick: () => setDialog('profile') },
              {
                label: 'Preferences',
                onClick: () => setDialog('preferences'),
              },
              { type: 'divider' },
              {
                label: 'Workspace settings',
                onClick: () => openScreen('settings'),
              },
              { label: 'Sign out', onClick: () => leave.mutate() },
            ]}
          />
        )
      }
    >
      {session.isLoadingError && (
        <LoadFailed title="Meridian" failed={[session]} />
      )}
      {user && renderScreen(user)}
      {user && dialog === 'profile' && (
        <ProfileModal user={user} onClose={() => setDialog(null)} />
      )}
      {user && dialog === 'preferences' && (
        <PreferencesModal user={user} onClose={() => setDialog(null)} />
      )}
    </AppShell>
  );
}

/** Starts a page at its top, for the eye and the keyboard. */
function startPage() {
  window.scrollTo(0, 0);
  focusPageIfLost();
}

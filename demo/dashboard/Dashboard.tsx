import { useBrand } from '../shared/brands';
import { useEffect, useRef, useState } from 'react';
import { AppShell, Breadcrumb, Button, DropdownMenu } from 'cledger';
import { getAccount } from './api/accounts';
import { useLoad } from '../shared/useLoad';
import { usePath } from '../shared/usePath';
import { AboutScreen } from './about/AboutScreen';
import { AccountPage } from './accounts/AccountPage';
import { AccountsScreen } from './accounts/AccountsScreen';
import { getSession, signOut } from './api/session';
import { useChange } from '../shared/useChange';
import { AuditScreen } from './audit/AuditScreen';
import { BillingScreen } from './billing/BillingScreen';
import { InvoiceEditor } from './billing/InvoiceEditor';
import type { InvoiceForm } from './billing/invoiceForm';
import { SendInvoice } from './billing/SendInvoice';
import { CustomerInvoice } from './customer/CustomerInvoice';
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
import { useWarnBeforeLeaving } from './shared/useWarnBeforeLeaving';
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
 * Its address is /<screen>/<record>, and for an account also /<tab>. That of an
 * invoice can end in /edit or /send, and /invoice/<id> is for its customer.
 */
export function Dashboard() {
  const { brand } = useBrand();
  const path = usePath();
  const session = useLoad(getSession);
  const user = session.data?.user;
  const workspace = session.data?.workspace;
  const [dialog, setDialog] = useState<'profile' | 'preferences' | null>(null);
  // Kept here so that it survives a visit to another screen, and a session that
  // expires if the same person signs in again.
  const [settingsDraft, setSettingsDraft] = useState<Settings | null>(null);
  // By the ID of the invoice, or 'new'.
  const [invoiceDrafts, setInvoiceDrafts] = useState<
    Record<string, InvoiceForm | undefined>
  >({});
  function discardDrafts() {
    setSettingsDraft(null);
    setInvoiceDrafts({});
  }
  const [draftOwner, setDraftOwner] = useState(user?.email);
  if (user && user.email !== draftOwner) {
    setDraftOwner(user.email);
    discardDrafts();
  }
  useWarnBeforeLeaving(
    settingsDraft !== null || Object.values(invoiceDrafts).some(Boolean),
  );
  const leave = useChange(signOut, discardDrafts);

  const [screenName, recordId, tab] = path.split('/').slice(1);
  const requested = screenName || 'overview';
  const accountId = requested === 'accounts' ? recordId : undefined;
  const { data: account } = useLoad(
    async () => (accountId ? getAccount(accountId) : undefined),
    [accountId],
  );
  // The page of a customer, who doesn't sign in.
  const customerInvoice = requested === 'invoice' ? recordId : undefined;
  const isMissingAccount = account === null;
  const screen = isScreen(requested) && !isMissingAccount ? requested : null;

  const section = sections.find(({ id }) => id === recordId);
  const isUnknownSection = screen === 'settings' && recordId && !section;

  // Tickets and invoices open over their list, which stays where it is.
  // Writing and sending an invoice take the whole page.
  const invoiceStep =
    screen === 'billing' &&
    (recordId === 'new' || tab === 'edit'
      ? 'write'
      : tab === 'send' && recordId
        ? 'send'
        : null);
  const isOverlay =
    screen === 'support' || (screen === 'billing' && !invoiceStep);

  const label = screen ? screens[screen].label : 'Not found';
  const isExpired = requested === 'session-expired';
  const title = customerInvoice
    ? `${tab === 'pay' ? 'Pay invoice' : 'Invoice'} ${customerInvoice}`
    : !user
      ? 'Sign in'
      : isExpired
        ? 'Session expired'
        : (account?.name ?? pageName() ?? label);
  useEffect(() => {
    if (workspace) document.title = `${title} · ${workspace.workspaceName}`;
  }, [title, workspace]);

  /** What the page is called when it is more than a screen from the menu. */
  function pageName() {
    if (isUnknownSection) return 'Not found';
    if (screen === 'settings') {
      return `${(section ?? sections[0]!).label} · ${label}`;
    }
    if (recordId === 'new' && invoiceStep) return 'New invoice';
    if (invoiceStep === 'write') return `Edit ${recordId}`;
    if (invoiceStep === 'send') return `Send ${recordId}`;
    if (isOverlay && recordId) return `${recordId} · ${label}`;
  }

  const isPageWithSteps = invoiceStep || customerInvoice;
  useOnChange(
    isOverlay
      ? screen
      : `${requested}/${recordId}${isPageWithSteps ? `/${tab}` : ''}`,
    startPage,
  );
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

  if (customerInvoice) {
    return <CustomerInvoice id={customerInvoice} isPaying={tab === 'pay'} />;
  }
  if (workspace && !user) {
    return <SignIn workspace={workspace} />;
  }
  if (workspace && user && isExpired) {
    return <SessionExpired user={user} timeout={workspace.sessionTimeout} />;
  }

  function renderScreen(user: Member) {
    if (!screen || isUnknownSection) {
      return <NotFound path={path} isAccount={isMissingAccount} />;
    }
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
        if (invoiceStep === 'write') {
          const id = recordId!;
          return (
            <InvoiceEditor
              key={id}
              invoiceId={id === 'new' ? undefined : id}
              draft={invoiceDrafts[id]}
              onDraftChange={(form) =>
                setInvoiceDrafts((drafts) => ({ ...drafts, [id]: form }))
              }
            />
          );
        }
        if (invoiceStep === 'send') {
          return <SendInvoice key={recordId} user={user} id={recordId!} />;
        }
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
            section={section?.id ?? 'general'}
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
      name={brand.appName}
      logo={brand.logo}
      wordmark={brand.wordmark}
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
            ...(invoiceStep
              ? [{ label: recordId === 'new' ? 'New invoice' : recordId! }]
              : []),
          ]}
        />
      }
      tools={
        user && (
          <DropdownMenu
            align="end"
            trigger={
              <Button variant="text" loading={leave.isSaving}>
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
              { label: 'Sign out', onClick: () => leave.run() },
            ]}
          />
        )
      }
    >
      {session.error && (
        <LoadFailed
          title="Meridian"
          error={session.error}
          onRetry={session.retry}
        />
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

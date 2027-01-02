import { useRef, type ReactNode } from 'react';
import styles from './AppShell.module.scss';
import { Sidebar, type NavigationGroup } from './Sidebar.js';

export interface AppShellProps {
  /** The name of the app, at the top of the sidebar. */
  name: string;
  /** An 18px mark before the name. A plain square by default. */
  logo?: ReactNode;
  /**
   * The name as the brand writes it, in place of `logo` and `name`. They still
   * show when the sidebar is collapsed, and to screen readers.
   */
  wordmark?: ReactNode;
  navigation: readonly NavigationGroup[];
  /** The `href` of the navigation item to mark as current. */
  currentHref?: string;
  /** Opens a link with the app's router, in place of a page load. */
  onNavigate?: (href: string) => void;
  /** The left of the top bar, usually a Breadcrumb. */
  breadcrumb?: ReactNode;
  /** The right of the top bar, such as a menu for the person's account. */
  tools?: ReactNode;
  /** The page: a PageHeader, then its content. */
  children: ReactNode;
}

/** The frame around every page of an app. Goes once, at the top. */
export function AppShell({
  name,
  logo,
  wordmark,
  navigation,
  currentHref,
  onNavigate,
  breadcrumb,
  tools,
  children,
}: AppShellProps) {
  const main = useRef<HTMLElement>(null);

  return (
    <div className={styles.shell}>
      {/* A button, as a link to #main would get in the way of hash routers. */}
      <button
        type="button"
        className={styles.skip}
        onClick={() => main.current?.focus()}
      >
        Skip to content
      </button>
      <Sidebar
        name={name}
        logo={logo}
        wordmark={wordmark}
        navigation={navigation}
        currentHref={currentHref}
        onNavigate={onNavigate}
      />
      <div className={styles.page}>
        <header className={styles.topBar}>
          {breadcrumb}
          {tools && <div className={styles.tools}>{tools}</div>}
        </header>
        <main ref={main} className={styles.main} tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}

import { useEffect, useRef, type ComponentType, type ReactNode } from 'react';
import { catalog } from './catalog';
import { Dashboard } from './dashboard/Dashboard';
import { Basic as AppShellExample } from './pages/app-shell/demos/Basic';
import { GettingStartedPage } from './pages/GettingStartedPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { OverviewPage } from './pages/OverviewPage';
import { usePath } from './usePath';

const pages = new Map<string, { title: string; component: ComponentType }>([
  ['/', { title: 'Components', component: OverviewPage }],
  [
    '/getting-started',
    { title: 'Getting started', component: GettingStartedPage },
  ],
]);
for (const { entries } of catalog) {
  for (const { name, page } of entries) {
    pages.set(page.path, { title: name, component: page.component });
  }
}

export function App() {
  const path = usePath();
  // These fill the window, so they go without the site around them.
  if (path === '/examples/app-shell') return <AppShellExample />;
  if (path.startsWith('/dashboard')) return <Dashboard path={path} />;
  return <Site path={path} />;
}

function Site({ path }: { path: string }) {
  const { title, component: Page } = pages.get(path) ?? {
    title: 'Page not found',
    component: NotFoundPage,
  };
  const main = useRef<HTMLElement>(null);
  const shownPath = useRef(path);

  useEffect(() => {
    document.title = `${title} · cledger`;
    // Moving to another page starts at its top, for the eye and the keyboard.
    if (shownPath.current !== path) {
      shownPath.current = path;
      window.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    }
  }, [path, title]);

  return (
    <div className="site">
      <a
        className="skip-link"
        href="#main"
        onClick={(event) => {
          // The # part of the address already names the page.
          event.preventDefault();
          main.current?.focus();
        }}
      >
        Skip to content
      </a>
      <header className="sidebar">
        <a className="wordmark" href="#/">
          cledger
        </a>
        <nav aria-label="Components">
          <NavLink path="/getting-started" current={path}>
            Getting started
          </NavLink>
          <NavLink path="/" current={path}>
            All components
          </NavLink>
          <NavLink path="/dashboard/accounts" current={path}>
            Example dashboard
          </NavLink>
          {catalog.map(({ name: group, entries }) => (
            <div key={group} className="nav-group">
              <div className="nav-group-name">{group}</div>
              {entries.map(({ name, page }) => (
                <NavLink key={name} path={page.path} current={path}>
                  {name}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
      </header>
      <main id="main" ref={main} tabIndex={-1}>
        <Page />
      </main>
    </div>
  );
}

function NavLink(props: {
  path: string;
  current: string;
  children: ReactNode;
}) {
  return (
    <a
      className="nav-link"
      href={`#${props.path}`}
      aria-current={props.path === props.current ? 'page' : undefined}
    >
      {props.children}
    </a>
  );
}

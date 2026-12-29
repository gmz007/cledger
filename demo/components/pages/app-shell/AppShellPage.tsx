import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import basicCode from './demos/Basic.tsx?raw';

export function AppShellPage() {
  return (
    <>
      <h1>App shell</h1>
      <p className="lead">Sidebar, top bar and page header.</p>
      <CodeBlock code="import { AppShell, PageHeader } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it once, around every page of an app.</li>
          <li>
            Start each page with a PageHeader, then its panels and tables.
          </li>
          <li>
            Below 1280px the sidebar shrinks to icons, so give every item one.
          </li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            title="An empty app"
            description="Fills the window, so it opens on its own page."
            code={basicCode}
          >
            <a href="#/examples/app-shell">Open the example</a>
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <h3 className="options-name">AppShell</h3>
        <PropsTable
          rows={[
            {
              name: 'name',
              required: true,
              type: 'string',
              description: 'The name of the app.',
            },
            {
              name: 'logo',
              type: 'ReactNode',
              description:
                'An 18px mark before the name. A plain square by default.',
            },
            {
              name: 'navigation',
              required: true,
              type: 'NavigationGroup[]',
              description: 'The groups in the sidebar.',
            },
            {
              name: 'currentHref',
              type: 'string',
              description: 'The href of the item to mark as current.',
            },
            {
              name: 'onNavigate',
              type: '(href) => void',
              description:
                'Opens a link with your router, in place of a page load.',
            },
            {
              name: 'breadcrumb',
              type: 'ReactNode',
              description: 'The left of the top bar.',
            },
            {
              name: 'tools',
              type: 'ReactNode',
              description: 'The right of the top bar, such as an account menu.',
            },
            {
              name: 'children',
              required: true,
              type: 'ReactNode',
              description: 'The page.',
            },
          ]}
        />
        <h3 className="options-name">NavigationGroup</h3>
        <PropsTable
          rows={[
            { name: 'label', type: 'string', description: 'Names the group.' },
            {
              name: 'items',
              required: true,
              type: 'NavigationItem[]',
              description: 'The links, in order.',
            },
          ]}
        />
        <h3 className="options-name">NavigationItem</h3>
        <PropsTable
          rows={[
            {
              name: 'label',
              required: true,
              type: 'string',
              description: 'The name of the page.',
            },
            {
              name: 'href',
              required: true,
              type: 'string',
              description: 'Its address.',
            },
            {
              name: 'icon',
              required: true,
              type: 'ReactNode',
              description:
                'Stands in for the label when the sidebar is collapsed. Best at 17px.',
            },
          ]}
        />
        <h3 className="options-name">PageHeader</h3>
        <PropsTable
          rows={[
            {
              name: 'title',
              required: true,
              type: 'ReactNode',
              description: 'The name of the page.',
            },
            {
              name: 'description',
              type: 'ReactNode',
              description: 'A line below the title.',
            },
            {
              name: 'actions',
              type: 'ReactNode',
              description: 'Buttons at the right. Put the main one last.',
            },
          ]}
        />
        <p>
          Skip to content, the first stop of the Tab key, moves past the
          sidebar. The shell fills the window, so set the margin of body to 0.
        </p>
        <p>
          To keep a bar of your own above the shell, such as a notice, make it
          sticky and set --cl-app-shell-top on :root to its height.
        </p>
      </section>
    </>
  );
}

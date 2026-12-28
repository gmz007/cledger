import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Basic } from './demos/Basic';
import basicCode from './demos/Basic.tsx?raw';

export function BreadcrumbPage() {
  return (
    <>
      <h1>Breadcrumb</h1>
      <p className="lead">Shows where the page sits.</p>
      <CodeBlock code="import { Breadcrumb } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Put it in the top bar of App shell.</li>
          <li>End it with the current page, which is not a link.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            title="Basic"
            description="A level without a page of its own is plain text."
            code={basicCode}
          >
            <Basic />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <h3 className="options-name">Breadcrumb</h3>
        <PropsTable
          rows={[
            {
              name: 'items',
              required: true,
              type: 'BreadcrumbItem[]',
              description: 'The levels from the top down.',
            },
            {
              name: 'onNavigate',
              type: '(href) => void',
              description:
                'Opens a link with your router, in place of a page load.',
            },
          ]}
        />
        <h3 className="options-name">BreadcrumbItem</h3>
        <PropsTable
          rows={[
            {
              name: 'label',
              required: true,
              type: 'string',
              description: 'The name of the level.',
            },
            {
              name: 'href',
              type: 'string',
              description: 'Its address, if it has a page.',
            },
          ]}
        />
      </section>
    </>
  );
}

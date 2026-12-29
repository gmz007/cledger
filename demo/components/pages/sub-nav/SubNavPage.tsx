import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Basic } from './demos/Basic';
import basicCode from './demos/Basic.tsx?raw';

export function SubNavPage() {
  return (
    <>
      <h1>Sub-nav</h1>
      <p className="lead">A vertical menu for the sections of one page.</p>
      <CodeBlock code="import { SubNav } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>
            Use it for a page with many sections, such as settings, where each
            has an address of its own.
          </li>
          <li>Use Tabs for two or three views of one record.</li>
          <li>Use App shell to move between the pages of an app.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            title="Settings"
            description="Below 960px the menu goes above the section."
            code={basicCode}
            layout="full"
          >
            <Basic />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <h3 className="options-name">SubNav</h3>
        <PropsTable
          rows={[
            {
              name: 'label',
              required: true,
              type: 'string',
              description: 'Names the menu for screen readers.',
            },
            {
              name: 'items',
              required: true,
              type: 'SubNavItem[]',
              description: 'The sections, in order.',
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
              name: 'children',
              required: true,
              type: 'ReactNode',
              description:
                'The section that is open, such as one or more Panels.',
            },
          ]}
        />
        <h3 className="options-name">SubNavItem</h3>
        <PropsTable
          rows={[
            {
              name: 'label',
              required: true,
              type: 'string',
              description: 'The name of the section.',
            },
            {
              name: 'href',
              required: true,
              type: 'string',
              description: 'Its address.',
            },
          ]}
        />
      </section>
    </>
  );
}

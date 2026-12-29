import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Basic } from './demos/Basic';
import basicCode from './demos/Basic.tsx?raw';
import { Stacked } from './demos/Stacked';
import stackedCode from './demos/Stacked.tsx?raw';

export function CollapsiblePage() {
  return (
    <>
      <h1>Collapsible</h1>
      <p className="lead">Hides detail until someone asks for it.</p>
      <CodeBlock code="import { Collapsible } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>
            Use it for detail that few people need, such as advanced settings.
          </li>
          <li>Don’t hide errors or required fields in it.</li>
          <li>Use Tabs for views that matter equally.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="full"
            title="Advanced settings"
            description="Closed at first. What you type is kept when you close it."
            code={basicCode}
          >
            <Basic />
          </Example>
          <Example
            layout="full"
            title="Stacked"
            description="Put several in a flush Panel for an accordion. Each opens on its own."
            code={stackedCode}
          >
            <Stacked />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <PropsTable
          rows={[
            {
              name: 'title',
              required: true,
              type: 'ReactNode',
              description:
                'Names the content. It stays the same whether open or closed.',
            },
            {
              name: 'children',
              required: true,
              type: 'ReactNode',
              description: 'What it shows when open.',
            },
            {
              name: 'defaultOpen',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Shows the content at first.',
            },
          ]}
        />
      </section>
    </>
  );
}

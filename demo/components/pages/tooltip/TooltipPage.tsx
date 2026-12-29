import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Basic } from './demos/Basic';
import basicCode from './demos/Basic.tsx?raw';

export function TooltipPage() {
  return (
    <>
      <h1>Tooltip</h1>
      <p className="lead">Explains a control on hover or focus.</p>
      <CodeBlock code="import { Tooltip } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it for a detail that people can do without.</li>
          <li>Put anything they need in the page itself.</li>
          <li>A button with only an icon still needs an aria-label.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            title="Basic"
            description="Hover over a button, or move to it with Tab."
            code={basicCode}
          >
            <Basic />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <PropsTable
          rows={[
            {
              name: 'content',
              required: true,
              type: 'string',
              description: 'The text. A few words.',
            },
            {
              name: 'children',
              required: true,
              type: 'ReactElement',
              description: 'The control it describes.',
            },
            {
              name: 'side',
              type: "'top' | 'right' | 'bottom' | 'left'",
              defaultValue: "'top'",
              description: 'Where it opens, if there is room.',
            },
          ]}
        />
        <p>
          Touch screens have no hover, so a tooltip may never be seen there.
        </p>
      </section>
    </>
  );
}

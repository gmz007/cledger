import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Quota } from './demos/Quota';
import quotaCode from './demos/Quota.tsx?raw';
import { InTable } from './demos/InTable';
import inTableCode from './demos/InTable.tsx?raw';

export function ProgressBarPage() {
  return (
    <>
      <h1>Progress bar</h1>
      <p className="lead">How much of a quota is used.</p>
      <CodeBlock code="import { ProgressBar } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it for a share of a known limit.</li>
          <li>It turns red at 90%, or at the percentage you choose.</li>
          <li>
            Say the number elsewhere if people need more than a percentage.
          </li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="stack"
            title="Levels"
            description="Normal, close to the limit and over it."
            code={quotaCode}
          >
            <Quota />
          </Example>
          <Example
            layout="full"
            title="In a table"
            description="The label names the row it belongs to."
            code={inTableCode}
          >
            <InTable />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <PropsTable
          rows={[
            {
              name: 'label',
              required: true,
              type: 'string',
              description: 'Says what is measured, for screen readers.',
            },
            {
              name: 'value',
              required: true,
              type: 'number',
              description: 'The amount used.',
            },
            {
              name: 'max',
              type: 'number',
              defaultValue: '100',
              description: 'The amount that fills the bar.',
            },
            {
              name: 'highAt',
              type: 'number',
              defaultValue: '90',
              description: 'The percentage from which it turns red.',
            },
          ]}
        />
      </section>
    </>
  );
}

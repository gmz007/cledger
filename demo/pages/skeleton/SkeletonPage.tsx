import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Record } from './demos/Record';
import recordCode from './demos/Record.tsx?raw';

export function SkeletonPage() {
  return (
    <>
      <h1>Skeleton</h1>
      <p className="lead">Holds the layout while data loads.</p>
      <CodeBlock code="import { Skeleton } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it where the content will be, at about its size.</li>
          <li>For rows, set loading on Table instead.</li>
          <li>
            Set aria-busy on the part that is loading, as screen readers skip
            the bars.
          </li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="full"
            title="Details of a record"
            description="Turn off Loading to see that nothing moves."
            code={recordCode}
          >
            <Record />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <PropsTable
          rows={[
            {
              name: 'width',
              type: 'number | string',
              defaultValue: "'100%'",
              description: 'Any CSS width.',
            },
            {
              name: 'height',
              type: 'number | string',
              defaultValue: '9',
              description: 'Any CSS height, for something other than text.',
            },
            {
              name: 'secondary',
              type: 'boolean',
              defaultValue: 'false',
              description: 'A thinner, lighter bar for a second line.',
            },
          ]}
        />
      </section>
    </>
  );
}

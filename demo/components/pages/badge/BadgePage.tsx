import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Statuses } from './demos/Statuses';
import statusesCode from './demos/Statuses.tsx?raw';

export function BadgePage() {
  return (
    <>
      <h1>Badge</h1>
      <p className="lead">Shows the status of a record.</p>
      <CodeBlock code="import { Badge } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it for a status that a record keeps, such as Active.</li>
          <li>Use the same colour for the same status everywhere.</li>
          <li>Name the status in one or two words.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            title="Statuses"
            description="Match the colour to what the status means."
            code={statusesCode}
          >
            <Statuses />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <PropsTable
          rows={[
            {
              name: 'children',
              required: true,
              type: 'ReactNode',
              description: 'The name of the status.',
            },
            {
              name: 'status',
              type: "'success' | 'info' | 'warning' | 'error' | 'neutral' | 'draft'",
              defaultValue: "'neutral'",
              description:
                'Sets the colour. draft is for records that are not in use yet.',
            },
          ]}
        />
      </section>
    </>
  );
}

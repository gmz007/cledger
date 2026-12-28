import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Basic } from './demos/Basic';
import basicCode from './demos/Basic.tsx?raw';
import { WithTable } from './demos/WithTable';
import withTableCode from './demos/WithTable.tsx?raw';
import { Destructive } from './demos/Destructive';
import destructiveCode from './demos/Destructive.tsx?raw';

export function PanelPage() {
  return (
    <>
      <h1>Panel</h1>
      <p className="lead">Groups related content in a box.</p>
      <CodeBlock code="import { Panel } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use one for each group of content on a page.</li>
          <li>
            Set flush for a table, so that the panel draws the only border.
          </li>
          <li>Do not put a panel inside another one.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="full"
            title="With a form"
            description="The right of the header holds a short note or buttons."
            code={basicCode}
          >
            <Basic />
          </Example>
          <Example
            layout="full"
            title="Around a table"
            description="Filters go above the table, with a line between them."
            code={withTableCode}
          >
            <WithTable />
          </Example>
          <Example
            layout="full"
            title="Destructive"
            description="For actions that remove something."
            code={destructiveCode}
          >
            <Destructive />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <PropsTable
          rows={[
            {
              name: 'title',
              type: 'ReactNode',
              description: 'Names the panel.',
            },
            {
              name: 'extra',
              type: 'ReactNode',
              description:
                'The right of the header, for a short note or buttons.',
            },
            {
              name: 'flush',
              type: 'boolean',
              defaultValue: 'false',
              description:
                'Takes the content to the edges, with a line between its parts.',
            },
            {
              name: 'destructive',
              type: 'boolean',
              defaultValue: 'false',
              description:
                'Turns the title red, for actions that remove something.',
            },
            {
              name: 'children',
              required: true,
              type: 'ReactNode',
              description: 'The content.',
            },
          ]}
        />
        <p>
          With flush, a Table or Pagination goes straight into the panel. Wrap
          anything else in a div, as the panel removes the border of its parts.
        </p>
      </section>
    </>
  );
}

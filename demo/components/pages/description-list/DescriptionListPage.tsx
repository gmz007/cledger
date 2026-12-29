import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Amounts } from './demos/Amounts';
import amountsCode from './demos/Amounts.tsx?raw';
import { Record } from './demos/Record';
import recordCode from './demos/Record.tsx?raw';

export function DescriptionListPage() {
  return (
    <>
      <h1>Description list</h1>
      <p className="lead">The names and values of a record.</p>
      <CodeBlock code="import { DescriptionList } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it for the details of one record, in a Panel or Drawer.</li>
          <li>For several records with the same details, use a Table.</li>
          <li>
            While the record loads, give each item a Skeleton as its value.
          </li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="full"
            title="Details of a record"
            description="Uses as many columns as fit. A missing value shows as a dash."
            code={recordCode}
          >
            <Record />
          </Example>
          <Example
            layout="full"
            title="Amounts in rows"
            description="Lines up amounts at the right, with their total at the end."
            code={amountsCode}
          >
            <Amounts />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <h3 className="options-name">DescriptionList</h3>
        <PropsTable
          rows={[
            {
              name: 'items',
              required: true,
              type: 'DescriptionListItem[]',
              description: 'The names and values, in order.',
            },
            {
              name: 'layout',
              type: "'columns' | 'rows'",
              defaultValue: "'columns'",
              description:
                'Puts each value below its label, or at the right of it.',
            },
          ]}
        />
        <h3 className="options-name">DescriptionListItem</h3>
        <PropsTable
          rows={[
            {
              name: 'label',
              required: true,
              type: 'string',
              description: 'The name. Different for each item.',
            },
            {
              name: 'value',
              required: true,
              type: 'ReactNode',
              description: 'The value, such as text, a Badge or a link.',
            },
            {
              name: 'mono',
              type: 'boolean',
              defaultValue: 'false',
              description:
                'Uses the monospaced font, for numbers, IDs and times.',
            },
            {
              name: 'total',
              type: 'boolean',
              defaultValue: 'false',
              description:
                'Makes the item stand out as the sum of the others, in rows.',
            },
          ]}
        />
      </section>
    </>
  );
}

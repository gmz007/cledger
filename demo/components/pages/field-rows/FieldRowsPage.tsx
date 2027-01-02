import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Items } from './demos/Items';
import itemsCode from './demos/Items.tsx?raw';
import { Order } from './demos/Order';
import orderCode from './demos/Order.tsx?raw';

export function FieldRowsPage() {
  return (
    <>
      <h1>Field rows</h1>
      <p className="lead">A short list that people build inside a form.</p>
      <CodeBlock code="import { FieldRows } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it for rows people add, such as the items on an invoice.</li>
          <li>For a longer list, or one to search or sort, use a Table.</li>
          <li>
            Use up to four columns, so that a row fits on a phone. Put the one
            with the longest text first, without a width.
          </li>
          <li>
            Totals, and a rule such as “Add at least one item”, belong to the
            form.
          </li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="full"
            title="Items on an invoice"
            description="Empty a field and check the items to see an error. Each one sits below its own row."
            code={itemsCode}
          >
            <Items />
          </Example>
          <Example
            layout="full"
            title="Starting with no rows"
            description="Until there is a row, only the button shows."
            code={orderCode}
          >
            <Order />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <h3>FieldRows</h3>
        <PropsTable
          rows={[
            {
              name: 'label',
              type: 'string',
              required: true,
              description: 'Names the rows for screen readers.',
            },
            {
              name: 'columns',
              type: 'FieldRowsColumn[]',
              required: true,
              description: 'The fields of a row. See below.',
            },
            {
              name: 'data',
              type: 'Row[]',
              required: true,
              description: 'The rows, in the order they were added.',
            },
            {
              name: 'rowKey',
              type: '(row) => string',
              required: true,
              description:
                'Has to stay the same while the row is edited, so use an ID.',
            },
            {
              name: 'itemName',
              type: 'string',
              defaultValue: "'item'",
              description:
                'What one row is called, as in “Add item” and “Remove item 2”.',
            },
            {
              name: 'onAdd',
              type: '() => void',
              required: true,
              description:
                'Add an empty row at the end. Its first field gets the focus.',
            },
            {
              name: 'onRemove',
              type: '(row) => void',
              required: true,
              description:
                'Take the row out. The focus moves to the remove button of the next row.',
            },
          ]}
        />
        <h3>FieldRowsColumn</h3>
        <PropsTable
          rows={[
            {
              name: 'key',
              type: 'string',
              required: true,
              description: 'Identifies the column.',
            },
            {
              name: 'title',
              type: 'string',
              required: true,
              description:
                'Labels the field. Shown once above the rows, or with every field on a narrow screen.',
            },
            {
              name: 'render',
              type: '(row) => ReactNode',
              required: true,
              description: 'One form control, or a value that is only shown.',
            },
            {
              name: 'error',
              type: '(row) => ReactNode',
              description:
                'What is wrong with the field. Also marks the control as invalid.',
            },
            {
              name: 'width',
              type: 'number | string',
              description:
                'Any CSS width. Columns without one share the space that is left.',
            },
            {
              name: 'mono',
              type: 'boolean',
              defaultValue: 'false',
              description:
                'Uses the monospaced font for a value that is only shown.',
            },
          ]}
        />
      </section>
    </>
  );
}

import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Ticket } from './demos/Ticket';
import ticketCode from './demos/Ticket.tsx?raw';

export function TabsPage() {
  return (
    <>
      <h1>Tabs</h1>
      <p className="lead">Switches between views of one record.</p>
      <CodeBlock code="import { Tabs } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>
            Use it for views of the same record that are read one at a time.
          </li>
          <li>Use the navigation of App shell to move between pages.</li>
          <li>Name each tab in one or two words.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="full"
            title="Views of a ticket"
            description="Move with the arrow keys. What you type in Reply is kept."
            code={ticketCode}
          >
            <Ticket />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <h3 className="options-name">Tabs</h3>
        <PropsTable
          rows={[
            {
              name: 'label',
              required: true,
              type: 'string',
              description: 'Names the tabs for screen readers.',
            },
            {
              name: 'items',
              required: true,
              type: 'TabItem[]',
              description: 'The tabs, in order.',
            },
            {
              name: 'value',
              type: 'string',
              description:
                'The tab shown. Leave it out to let the tabs keep track of it.',
            },
            {
              name: 'defaultValue',
              type: 'string',
              description: 'The tab shown at first. The first one by default.',
            },
            {
              name: 'onChange',
              type: '(value) => void',
              description: 'Runs when another tab is chosen.',
            },
          ]}
        />
        <h3 className="options-name">TabItem</h3>
        <PropsTable
          rows={[
            {
              name: 'value',
              required: true,
              type: 'string',
              description: 'Identifies the tab.',
            },
            {
              name: 'label',
              required: true,
              type: 'ReactNode',
              description: 'The text of the tab.',
            },
            {
              name: 'content',
              required: true,
              type: 'ReactNode',
              description: 'What it shows.',
            },
            {
              name: 'disabled',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Greys it out.',
            },
          ]}
        />
      </section>
    </>
  );
}

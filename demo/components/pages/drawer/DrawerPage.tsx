import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Ticket } from './demos/Ticket';
import ticketCode from './demos/Ticket.tsx?raw';

export function DrawerPage() {
  return (
    <>
      <h1>Drawer</h1>
      <p className="lead">Record detail beside the list.</p>
      <CodeBlock code="import { Drawer } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it to read or edit one record without leaving the list.</li>
          <li>Use Modal for a short task with a clear end.</li>
          <li>Put the main action last in the footer.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            title="Ticket detail"
            description="Opens on the first field. The footer stays in view."
            code={ticketCode}
          >
            <Ticket />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <PropsTable
          rows={[
            {
              name: 'open',
              required: true,
              type: 'boolean',
              description: 'Shows or hides the drawer.',
            },
            {
              name: 'onClose',
              required: true,
              type: '() => void',
              description:
                'Runs on Escape, the close button or a click outside.',
            },
            {
              name: 'title',
              required: true,
              type: 'ReactNode',
              description: 'Names the record.',
            },
            {
              name: 'description',
              type: 'ReactNode',
              description:
                'A small line above the title, such as the record ID.',
            },
            {
              name: 'children',
              type: 'ReactNode',
              description: 'The content.',
            },
            { name: 'footer', type: 'ReactNode', description: 'The buttons.' },
          ]}
        />
        <p>
          Tab stays inside while it is open. Closing it returns focus to the
          control that opened it.
        </p>
        <p>
          Once a field inside has changed, a click outside does nothing, so a
          stray click can’t lose what was filled in. A control that saves at
          once counts too. Escape and the close button still close it. To ask
          before closing, open a ConfirmDialog in <code>onClose</code>.
        </p>
        <p>The title and the buttons stay in view while the content scrolls.</p>
      </section>
    </>
  );
}

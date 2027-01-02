import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Statuses } from './demos/Statuses';
import statusesCode from './demos/Statuses.tsx?raw';
import { Variations } from './demos/Variations';
import variationsCode from './demos/Variations.tsx?raw';

export function ToastPage() {
  return (
    <>
      <h1>Toast</h1>
      <p className="lead">Reports the result of an action.</p>
      <CodeBlock code="import { ToastProvider, useToast } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it for news that needs no answer.</li>
          <li>Use an error on the Field for a mistake in a form.</li>
          <li>Offer Undo where you can.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            title="Statuses"
            description="They leave after 6 seconds. Errors and toasts with actions stay until closed."
            code={statusesCode}
          >
            <Statuses />
          </Example>
          <Example
            title="Variations"
            description="On one line, replaced by a newer message, and dark."
            code={variationsCode}
          >
            <Variations />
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
              description: 'What happened.',
            },
            {
              name: 'description',
              type: 'ReactNode',
              description: 'The details.',
            },
            {
              name: 'status',
              type: "'success' | 'info' | 'warning' | 'error' | 'neutral'",
              defaultValue: "'neutral'",
              description: 'The colour of the line at the left.',
            },
            {
              name: 'meta',
              type: 'ReactNode',
              description: 'A short detail at the right, such as a time.',
            },
            {
              name: 'actions',
              type: '{ label, onClick }[]',
              description: 'One or two actions. Each also closes the toast.',
            },
            {
              name: 'dark',
              type: 'boolean',
              defaultValue: 'false',
              description: 'The dark look, for messages from the system.',
            },
            {
              name: 'id',
              type: 'string',
              description: 'Replaces the toast that has this ID.',
            },
          ]}
        />
        <p>
          Put <code>ToastProvider</code> once around your app. In any component
          inside it, <code>useToast()</code> returns <code>show(options)</code>,
          which returns the ID of the toast, and <code>close(id)</code>.
        </p>
        <p>
          The latest three show, and older ones come back as those close. F6
          moves the keyboard to them.
        </p>
        <p>
          Toasts show above an open modal or drawer, clear of its buttons, and a
          click on one doesn’t close it.
        </p>
      </section>
    </>
  );
}

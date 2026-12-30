import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { FormModal } from './demos/FormModal';
import formModalCode from './demos/FormModal.tsx?raw';
import { MessageModal } from './demos/MessageModal';
import messageModalCode from './demos/MessageModal.tsx?raw';

export function ModalPage() {
  return (
    <>
      <h1>Modal</h1>
      <p className="lead">A focused task above the page.</p>
      <CodeBlock code="import { Modal } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it for a short task that belongs to the current page.</li>
          <li>Put Cancel first and the main action last in the footer.</li>
          <li>Name the action in the button: “Revoke key”, not “OK”.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            title="With a form"
            description="Opens on the first field, and Enter submits."
            code={formModalCode}
          >
            <FormModal />
          </Example>
          <Example
            title="With a message"
            description="For a quick decision."
            code={messageModalCode}
          >
            <MessageModal />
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
              description: 'Shows or hides the modal.',
            },
            {
              name: 'onClose',
              required: true,
              type: '() => void',
              description:
                'Runs on Escape, the close button or a click outside.',
            },
            {
              name: 'closeOnOutsideClick',
              type: 'boolean',
              defaultValue: 'true',
              description:
                'Turn it off when closing loses something, such as a key that is shown once.',
            },
            {
              name: 'title',
              required: true,
              type: 'ReactNode',
              description: 'Names the task.',
            },
            {
              name: 'description',
              type: 'ReactNode',
              description: 'One line under the title.',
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

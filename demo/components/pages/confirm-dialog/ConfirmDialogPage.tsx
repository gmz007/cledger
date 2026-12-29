import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { DeleteAccount } from './demos/DeleteAccount';
import deleteAccountCode from './demos/DeleteAccount.tsx?raw';
import { RevokeKey } from './demos/RevokeKey';
import revokeKeyCode from './demos/RevokeKey.tsx?raw';

export function ConfirmDialogPage() {
  return (
    <>
      <h1>Confirm dialog</h1>
      <p className="lead">Guards a destructive action.</p>
      <CodeBlock code="import { ConfirmDialog } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it before something that can’t be undone.</li>
          <li>Ask for typed text only when a mistake would be costly.</li>
          <li>Name the action in the button: “Delete account”, not “OK”.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            title="With text to type"
            description="Type Halliwell Freight to turn the button on."
            code={deleteAccountCode}
          >
            <DeleteAccount />
          </Example>
          <Example
            title="Without text to type"
            description="For smaller actions."
            code={revokeKeyCode}
          >
            <RevokeKey />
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
              description: 'Shows or hides the dialog.',
            },
            {
              name: 'onClose',
              required: true,
              type: '() => void',
              description: 'Runs on Escape, Cancel or the close button.',
            },
            {
              name: 'onConfirm',
              required: true,
              type: '() => void',
              description:
                'Runs on the confirm button. Close the dialog yourself.',
            },
            {
              name: 'title',
              required: true,
              type: 'ReactNode',
              description: 'Names the action.',
            },
            {
              name: 'description',
              type: 'ReactNode',
              description: 'The record it affects.',
            },
            {
              name: 'warning',
              type: '{ title, description? }',
              description: 'The consequence people must not miss.',
            },
            {
              name: 'impact',
              type: '{ title, items }',
              description:
                'What is affected. Each item has a label and a value.',
            },
            {
              name: 'textToType',
              type: 'string',
              description: 'Text to type exactly before confirming.',
            },
            {
              name: 'textToTypeLabel',
              type: 'ReactNode',
              defaultValue: "'Type the name to confirm'",
              description: 'The label of the text to type.',
            },
            {
              name: 'confirmLabel',
              required: true,
              type: 'ReactNode',
              description: 'The confirm button.',
            },
            {
              name: 'confirmDisabled',
              type: 'boolean',
              defaultValue: 'false',
              description:
                'Blocks confirming, such as while a field in children is empty.',
            },
            {
              name: 'confirmLoading',
              type: 'boolean',
              defaultValue: 'false',
              description:
                'Shows that the action is running, and blocks confirming again.',
            },
            {
              name: 'children',
              type: 'ReactNode',
              description: 'More fields, after the others.',
            },
          ]}
        />
        <p>
          A click outside doesn’t close it. Enter confirms only once the text
          matches.
        </p>
      </section>
    </>
  );
}

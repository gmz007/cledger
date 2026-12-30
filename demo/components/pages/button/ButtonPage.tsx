import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Disabled } from './demos/Disabled';
import disabledCode from './demos/Disabled.tsx?raw';
import { Loading } from './demos/Loading';
import loadingCode from './demos/Loading.tsx?raw';
import { SubmitForm } from './demos/SubmitForm';
import submitFormCode from './demos/SubmitForm.tsx?raw';
import { Variants } from './demos/Variants';
import variantsCode from './demos/Variants.tsx?raw';

export function ButtonPage() {
  return (
    <>
      <h1>Button</h1>
      <p className="lead">Starts an action, such as saving or deleting.</p>
      <CodeBlock code="import { Button } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use one primary button for the main action on a page.</li>
          <li>Use secondary for everything else. It is the default.</li>
          <li>Use destructive for actions that remove something.</li>
          <li>Use text for minor actions, such as opening saved views.</li>
          <li>Label it with a verb: “Export CSV”, not “CSV”.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            title="Variants"
            description="Primary, secondary, destructive and text."
            code={variantsCode}
          >
            <Variants />
          </Example>
          <Example
            title="Disabled"
            description="Blocks clicks and leaves the tab order."
            code={disabledCode}
          >
            <Disabled />
          </Example>
          <Example
            title="Loading"
            description="Shows that the action is running, and blocks clicks."
            code={loadingCode}
          >
            <Loading />
          </Example>
          <Example
            title="In a form"
            description="Only a button with type “submit” sends the form."
            code={submitFormCode}
          >
            <SubmitForm />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <PropsTable
          rows={[
            {
              name: 'variant',
              type: "'primary' | 'secondary' | 'destructive' | 'text'",
              defaultValue: "'secondary'",
              description: 'How much emphasis the button carries.',
            },
            {
              name: 'type',
              type: "'button' | 'submit' | 'reset'",
              defaultValue: "'button'",
              description: 'What the button does inside a form.',
            },
            {
              name: 'disabled',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Blocks the action and greys the button out.',
            },
            {
              name: 'loading',
              type: 'boolean',
              defaultValue: 'false',
              description:
                'Shows that the action is running, and blocks another click.',
            },
            {
              name: 'onClick',
              type: '(event) => void',
              description: 'Runs on click, Enter or Space.',
            },
            {
              name: 'className',
              type: 'string',
              description: 'Applies to the button, for setting its width.',
            },
          ]}
        />
        <p>
          It also accepts a ref and every other attribute of the HTML button
          element.
        </p>
        <p>
          A button that becomes disabled while it has the focus, such as Send
          after a click, keeps the focus until the person moves on. Clicks do
          nothing in the meantime. One that is loading also stays in the tab
          order.
        </p>
      </section>
    </>
  );
}

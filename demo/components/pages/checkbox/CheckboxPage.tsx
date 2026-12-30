import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { States } from './demos/States';
import statesCode from './demos/States.tsx?raw';
import { Validation } from './demos/Validation';
import validationCode from './demos/Validation.tsx?raw';
import { SelectAll } from './demos/SelectAll';
import selectAllCode from './demos/SelectAll.tsx?raw';

export function CheckboxPage() {
  return (
    <>
      <h1>Checkbox</h1>
      <p className="lead">Turns an option on, or selects several.</p>
      <CodeBlock code="import { Checkbox } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it for choices that apply when a form is saved.</li>
          <li>Use Switch for a setting that changes at once.</li>
          <li>Say what happens when it is on: “Email the owner”.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="stack"
            title="States"
            description="Off, on, disabled, and with help text."
            code={statesCode}
          >
            <States />
          </Example>
          <Example
            layout="stack"
            title="Select all"
            description="The first one is indeterminate while only some are on."
            code={selectAllCode}
          >
            <SelectAll />
          </Example>
          <Example
            layout="stack"
            title="Validation"
            description="Continue without accepting the terms to see the error."
            code={validationCode}
          >
            <Validation />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <PropsTable
          rows={[
            {
              name: 'children',
              type: 'ReactNode',
              description: 'The label. Without one, set aria-label.',
            },
            {
              name: 'checked',
              type: 'boolean',
              description:
                'Whether it is on. Leave it out to let the checkbox keep its own state.',
            },
            {
              name: 'defaultChecked',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Whether it starts on, when it keeps its own state.',
            },
            {
              name: 'indeterminate',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Shows that only some of a group are on.',
            },
            {
              name: 'onChange',
              type: '(event) => void',
              description: 'Runs when it changes. Read event.target.checked.',
            },
            {
              name: 'disabled',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Blocks changes and greys it out.',
            },
            {
              name: 'help',
              type: 'ReactNode',
              description:
                'What the option changes, under the label. An error takes its place.',
            },
            {
              name: 'error',
              type: 'ReactNode',
              description: 'What is wrong. Marks the checkbox as invalid.',
            },
            {
              name: 'className',
              type: 'string',
              description:
                'Applies to the checkbox and its label together. So does style.',
            },
          ]}
        />
        <p>
          It also accepts a ref and every other attribute of the HTML input
          element, such as name, value and required.
        </p>
      </section>
    </>
  );
}

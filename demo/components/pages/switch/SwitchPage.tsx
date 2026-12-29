import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Settings } from './demos/Settings';
import settingsCode from './demos/Settings.tsx?raw';
import { WithError } from './demos/WithError';
import withErrorCode from './demos/WithError.tsx?raw';

export function SwitchPage() {
  return (
    <>
      <h1>Switch</h1>
      <p className="lead">Turns a setting on or off.</p>
      <CodeBlock code="import { Switch } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it for a setting that takes effect at once.</li>
          <li>Use Checkbox for a choice that waits for a save.</li>
          <li>Name the setting, not the action: “Require single sign-on”.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="stack"
            title="Settings"
            description="The switches line up at the right."
            code={settingsCode}
          >
            <Settings />
          </Example>
          <Example
            layout="stack"
            title="Error"
            description="For a setting that couldn’t be changed."
            code={withErrorCode}
          >
            <WithError />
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
              name: 'help',
              type: 'ReactNode',
              description:
                'What the setting changes, under the label. An error takes its place.',
            },
            {
              name: 'checked',
              type: 'boolean',
              description:
                'Whether it is on. Leave it out to let the switch keep its own state.',
            },
            {
              name: 'defaultChecked',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Whether it starts on, when it keeps its own state.',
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
              name: 'error',
              type: 'ReactNode',
              description: 'What is wrong. Marks the switch as invalid.',
            },
            {
              name: 'className',
              type: 'string',
              description:
                'Applies to the switch and its label together. So does style.',
            },
          ]}
        />
        <p>
          It also accepts a ref and every other attribute of the HTML input
          element, such as name and required.
        </p>
      </section>
    </>
  );
}

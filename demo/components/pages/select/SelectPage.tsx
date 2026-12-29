import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Basic } from './demos/Basic';
import basicCode from './demos/Basic.tsx?raw';
import { States } from './demos/States';
import statesCode from './demos/States.tsx?raw';

export function SelectPage() {
  return (
    <>
      <h1>Select</h1>
      <p className="lead">Picks one option from a list.</p>
      <CodeBlock code="import { Select } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it for about 4 to 15 options. For more, use a Combobox.</li>
          <li>Use RadioGroup when people should see every option at once.</li>
          <li>Put it in a Field, so it has a label and a place for errors.</li>
          <li>Type the first letters of an option to jump to it.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="stack"
            title="Basic"
            description="The app holds the chosen value."
            code={basicCode}
          >
            <Basic />
          </Example>
          <Example
            layout="stack"
            title="States"
            description="Error, disabled select and disabled option."
            code={statesCode}
          >
            <States />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <h3 className="options-name">Select</h3>
        <PropsTable
          rows={[
            {
              name: 'options',
              required: true,
              type: 'SelectOption[]',
              description:
                'The choices, in order. The list says so when it is empty.',
            },
            {
              name: 'value',
              type: 'string | null',
              description: 'The chosen value. Null means no choice.',
            },
            {
              name: 'defaultValue',
              type: 'string',
              description:
                'The starting value, when the select keeps its own state.',
            },
            {
              name: 'onChange',
              type: '(value) => void',
              description: 'Runs when a different option is chosen.',
            },
            {
              name: 'placeholder',
              type: 'string',
              defaultValue: "'Select'",
              description: 'Shown while nothing is chosen.',
            },
            {
              name: 'disabled',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Blocks the select and greys it out.',
            },
            {
              name: 'name',
              type: 'string',
              description: 'Sends the value under this name with a form.',
            },
            {
              name: 'required',
              type: 'boolean',
              defaultValue: 'false',
              description:
                'Stops the form from being submitted without a choice.',
            },
            {
              name: 'aria-label',
              type: 'string',
              description: 'Names the select when it isn’t in a Field.',
            },
            {
              name: 'className',
              type: 'string',
              description: 'Applies to the select, for setting its width.',
            },
          ]}
        />
        <h3 className="options-name">SelectOption</h3>
        <PropsTable
          rows={[
            {
              name: 'value',
              required: true,
              type: 'string',
              description: 'Identifies the option.',
            },
            {
              name: 'label',
              required: true,
              type: 'string',
              description: 'The text of the option.',
            },
            {
              name: 'disabled',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Keeps it from being chosen.',
            },
          ]}
        />
        <p>
          Select also accepts a ref and every other attribute of the HTML button
          element, such as id and onBlur.
        </p>
      </section>
    </>
  );
}

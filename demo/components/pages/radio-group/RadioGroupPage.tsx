import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Descriptions } from './demos/Descriptions';
import descriptionsCode from './demos/Descriptions.tsx?raw';
import { States } from './demos/States';
import statesCode from './demos/States.tsx?raw';
import { Validation } from './demos/Validation';
import validationCode from './demos/Validation.tsx?raw';

export function RadioGroupPage() {
  return (
    <>
      <h1>Radio group</h1>
      <p className="lead">Picks one of a few options that stay in view.</p>
      <CodeBlock code="import { RadioGroup } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it for 2 to 5 options that people should compare.</li>
          <li>Use Select for more options, or where space is tight.</li>
          <li>Put it in a Field, so it has a label and a place for errors.</li>
          <li>Start with the most common option chosen, if there is one.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="stack"
            title="Descriptions"
            description="A line under each option says what it means."
            code={descriptionsCode}
          >
            <Descriptions />
          </Example>
          <Example
            layout="stack"
            title="States"
            description="Disabled option and disabled group."
            code={statesCode}
          >
            <States />
          </Example>
          <Example
            layout="stack"
            title="Validation"
            description="Continue without choosing a region to see the error."
            code={validationCode}
          >
            <Validation />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <h3 className="options-name">RadioGroup</h3>
        <PropsTable
          rows={[
            {
              name: 'options',
              required: true,
              type: 'RadioOption[]',
              description: 'The choices, in order.',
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
                'The starting value, when the group keeps its own state.',
            },
            {
              name: 'onChange',
              type: '(value) => void',
              description: 'Runs when a different option is chosen.',
            },
            {
              name: 'disabled',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Blocks changes and greys out every option.',
            },
            {
              name: 'name',
              type: 'string',
              description: 'Sends the value under this name with a form.',
            },
            {
              name: 'form',
              type: 'string',
              description:
                'The ID of the form it belongs to, when that isn’t around it.',
            },
            {
              name: 'required',
              type: 'boolean',
              defaultValue: 'false',
              description:
                'Stops its form from being submitted without a choice. Needs a name.',
            },
            {
              name: 'aria-label',
              type: 'string',
              description: 'Names the group when it isn’t in a Field.',
            },
          ]}
        />
        <h3 className="options-name">RadioOption</h3>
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
              type: 'ReactNode',
              description: 'Names the option.',
            },
            {
              name: 'help',
              type: 'ReactNode',
              description: 'What choosing it means. Shown under the label.',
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
          RadioGroup also accepts a ref and every other attribute of the HTML
          div element, such as id and onBlur.
        </p>
      </section>
    </>
  );
}

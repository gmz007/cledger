import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Basic } from './demos/Basic';
import basicCode from './demos/Basic.tsx?raw';
import { AddRows } from './demos/AddRows';
import addRowsCode from './demos/AddRows.tsx?raw';
import { States } from './demos/States';
import statesCode from './demos/States.tsx?raw';

export function ComboboxPage() {
  return (
    <>
      <h1>Combobox</h1>
      <p className="lead">Finds one option in a long list as you type.</p>
      <CodeBlock code="import { Combobox } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>
            Use it for more than about 15 options. For fewer, use a Select.
          </li>
          <li>Put it in a Field, so it has a label and a place for errors.</li>
          <li>
            Give options a detail, such as an SKU or an email, when people may
            know them by it.
          </li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="stack"
            title="Basic"
            description="Type words from the name or the SKU, in any order."
            code={basicCode}
          >
            <Basic />
          </Example>
          <Example
            layout="stack"
            title="Adding rows"
            description="Keep the value at null, and the text clears after each choice."
            code={addRowsCode}
          >
            <AddRows />
          </Example>
          <Example
            layout="stack"
            title="States"
            description="Error, disabled combobox and disabled option."
            code={statesCode}
          >
            <States />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <h3 className="options-name">Combobox</h3>
        <PropsTable
          rows={[
            {
              name: 'options',
              required: true,
              type: 'ComboboxOption[]',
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
                'The starting value, when the combobox keeps its own state.',
            },
            {
              name: 'onChange',
              type: '(value | null) => void',
              description:
                'Runs when a different option is chosen, or with null when the text is deleted.',
            },
            {
              name: 'placeholder',
              type: 'string',
              defaultValue: "'Search'",
              description: 'Shown while nothing is chosen.',
            },
            {
              name: 'disabled',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Blocks the combobox and greys it out.',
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
              description: 'Names the combobox when it isn’t in a Field.',
            },
            {
              name: 'className',
              type: 'string',
              description: 'Applies to the combobox, for setting its width.',
            },
          ]}
        />
        <h3 className="options-name">ComboboxOption</h3>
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
              name: 'detail',
              type: 'string',
              description: 'A second text to show and to find it by.',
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
          Combobox also accepts a ref and every other attribute of the HTML
          input element, such as id and onBlur.
        </p>
        <p>
          While someone types, the first match is highlighted. Enter or Tab
          chooses the highlighted option, and Tab also moves on to the next
          control. Without typing, Tab leaves the choice as it was. Escape, or a
          click elsewhere, puts the last choice back.
        </p>
      </section>
    </>
  );
}

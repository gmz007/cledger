import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Basic } from './demos/Basic';
import basicCode from './demos/Basic.tsx?raw';
import { Values } from './demos/Values';
import valuesCode from './demos/Values.tsx?raw';

export function InputPage() {
  return (
    <>
      <h1>Input</h1>
      <p className="lead">A single line of text.</p>
      <CodeBlock code="import { Input } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Put it in a Field, so it has a label and a place for errors.</li>
          <li>Use mono for IDs, amounts and other exact values.</li>
          <li>Outside a Field, give it an aria-label.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="stack"
            title="Basic"
            description="A value, a placeholder and disabled."
            code={basicCode}
          >
            <Basic />
          </Example>
          <Example
            layout="stack"
            title="Exact values"
            description="Monospaced, with an optional confirmation."
            code={valuesCode}
          >
            <Values />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <PropsTable
          rows={[
            {
              name: 'value',
              type: 'string',
              description:
                'The text. Leave it out to let the input keep its own state.',
            },
            {
              name: 'defaultValue',
              type: 'string',
              description: 'The starting text, when it keeps its own state.',
            },
            {
              name: 'onChange',
              type: '(event) => void',
              description: 'Runs on every change. Read event.target.value.',
            },
            {
              name: 'mono',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Uses the monospaced font.',
            },
            {
              name: 'success',
              type: 'string',
              description: 'A short confirmation inside the input.',
            },
            {
              name: 'disabled',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Blocks editing and greys the input out.',
            },
            {
              name: 'className',
              type: 'string',
              description:
                'Applies to the box around the input, for setting its width. So does style.',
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

import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Basic } from './demos/Basic';
import basicCode from './demos/Basic.tsx?raw';

export function TextareaPage() {
  return (
    <>
      <h1>Textarea</h1>
      <p className="lead">Several lines of text.</p>
      <CodeBlock code="import { Textarea } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it for notes and reasons. Use Input for a single line.</li>
          <li>Put it in a Field, so it has a label and a place for errors.</li>
          <li>Outside a Field, give it an aria-label.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="stack"
            title="In a form"
            description="With help text, and with an error."
            code={basicCode}
          >
            <Basic />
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
                'The text. Leave it out to let the textarea keep its own state.',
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
              name: 'rows',
              type: 'number',
              defaultValue: '3',
              description: 'The height in lines. People can drag it taller.',
            },
            {
              name: 'disabled',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Blocks editing and greys the text out.',
            },
            {
              name: 'className',
              type: 'string',
              description: 'Applies to the textarea, for setting its width.',
            },
          ]}
        />
        <p>
          It also accepts a ref and every other attribute of the HTML textarea
          element, such as name and required.
        </p>
      </section>
    </>
  );
}

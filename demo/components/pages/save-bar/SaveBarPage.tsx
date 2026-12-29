import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Basic } from './demos/Basic';
import basicCode from './demos/Basic.tsx?raw';
import { Progress } from './demos/Progress';
import progressCode from './demos/Progress.tsx?raw';

export function SaveBarPage() {
  return (
    <>
      <h1>Save bar</h1>
      <p className="lead">
        Keeps saving in view while there are unsaved changes.
      </p>
      <CodeBlock code="import { SaveBar } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it on a page with more fields than fit on the screen.</li>
          <li>
            Put it after the fields, and show it only while something differs
            from what is saved.
          </li>
          <li>
            For a form in a Modal or Drawer, use the footer, which already stays
            in view.
          </li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="full"
            title="Unsaved changes"
            description="Change a field to see it. It leaves once the change is saved or discarded."
            code={basicCode}
          >
            <Basic />
          </Example>
          <Example
            layout="full"
            title="Progress and errors"
            description="The text can say how far along the work is, and why it can’t be saved yet."
            code={progressCode}
          >
            <Progress />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <PropsTable
          rows={[
            {
              name: 'title',
              type: 'ReactNode',
              defaultValue: "'Unsaved changes'",
              description: 'What isn’t saved, in a few words.',
            },
            {
              name: 'description',
              type: 'ReactNode',
              description:
                'The details, such as how many changes there are or what to correct.',
            },
            {
              name: 'actions',
              required: true,
              type: 'ReactNode',
              description: 'The buttons, with the one that saves last.',
            },
          ]}
        />
        <p>
          At the bottom of the window, toasts appear above it, and a field that
          gets the focus scrolls clear of it. It doesn’t stop anyone from
          leaving the page with unsaved changes.
        </p>
      </section>
    </>
  );
}

import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Statuses } from './demos/Statuses';
import statusesCode from './demos/Statuses.tsx?raw';
import { Actions } from './demos/Actions';
import actionsCode from './demos/Actions.tsx?raw';

export function BannerPage() {
  return (
    <>
      <h1>Banner</h1>
      <p className="lead">States a problem with the whole page.</p>
      <CodeBlock code="import { Banner } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it for something that stays true until someone acts.</li>
          <li>Use Toast for the result of an action.</li>
          <li>
            Put it at the top of the page, and say the number and the cause.
          </li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="full"
            title="Statuses"
            description="The line at the left shows how serious it is."
            code={statusesCode}
          >
            <Statuses />
          </Example>
          <Example
            layout="full"
            title="After a failed save"
            description="It is read out when it appears."
            code={actionsCode}
          >
            <Actions />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <PropsTable
          rows={[
            {
              name: 'title',
              required: true,
              type: 'ReactNode',
              description: 'What is wrong, in one line.',
            },
            {
              name: 'status',
              type: "'success' | 'info' | 'warning' | 'error' | 'neutral'",
              defaultValue: "'neutral'",
              description: 'Sets the colour of the line.',
            },
            {
              name: 'description',
              type: 'ReactNode',
              description: 'The details.',
            },
            {
              name: 'actions',
              type: 'ReactNode',
              description: 'Buttons at the right.',
            },
          ]}
        />
      </section>
    </>
  );
}

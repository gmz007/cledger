import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { RequestFailed } from './demos/RequestFailed';
import requestFailedCode from './demos/RequestFailed.tsx?raw';

export function ErrorStatePage() {
  return (
    <>
      <h1>Error state</h1>
      <p className="lead">Says what failed, with a trace ID.</p>
      <CodeBlock code="import { ErrorState } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it in place of content that could not be loaded.</li>
          <li>Name the cause, and say whether trying again can help.</li>
          <li>Give a trace ID that support can look up.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="full"
            title="Request failed"
            description="Offers to try again."
            code={requestFailedCode}
          >
            <RequestFailed />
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
              description: 'What failed.',
            },
            {
              name: 'description',
              type: 'ReactNode',
              description:
                'The cause, and what happens to the work in progress.',
            },
            {
              name: 'actions',
              type: 'ReactNode',
              description: 'Buttons below the text.',
            },
            {
              name: 'trace',
              type: 'ReactNode',
              description: 'An ID that support can look up.',
            },
          ]}
        />
        <p>Screen readers read it out when it appears.</p>
      </section>
    </>
  );
}

import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { FirstRun } from './demos/FirstRun';
import firstRunCode from './demos/FirstRun.tsx?raw';
import { NoResults } from './demos/NoResults';
import noResultsCode from './demos/NoResults.tsx?raw';

export function EmptyStatePage() {
  return (
    <>
      <h1>Empty state</h1>
      <p className="lead">Says what belongs in an empty list.</p>
      <CodeBlock code="import { EmptyState } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Say what belongs here in one sentence, and how to add it.</li>
          <li>
            When filters match nothing, keep them in view and offer to clear
            them.
          </li>
          <li>Use Error state when the list could not be loaded.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="full"
            title="Nothing yet"
            description="For a list that has no records."
            code={firstRunCode}
          >
            <FirstRun />
          </Example>
          <Example
            layout="full"
            title="No results"
            description="Pass it to a Table as empty."
            code={noResultsCode}
          >
            <NoResults />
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
              description: 'What is missing.',
            },
            {
              name: 'kind',
              type: "'empty' | 'no-results'",
              defaultValue: "'empty'",
              description: 'no-results leaves out the mark.',
            },
            {
              name: 'description',
              type: 'ReactNode',
              description: 'What belongs here, or which filters are on.',
            },
            {
              name: 'actions',
              type: 'ReactNode',
              description: 'Buttons below the text.',
            },
          ]}
        />
      </section>
    </>
  );
}

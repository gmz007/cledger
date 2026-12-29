import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Basic } from './demos/Basic';
import basicCode from './demos/Basic.tsx?raw';

export function PaginationPage() {
  return (
    <>
      <h1>Pagination</h1>
      <p className="lead">Moves through a long list.</p>
      <CodeBlock code="import { Pagination } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it when a server returns one page at a time.</li>
          <li>
            For records that are all loaded, set pageSize on Table instead.
          </li>
          <li>Put it below the list.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="full"
            title="Many pages"
            description="Pages in the middle are left out, and Next stays in place."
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
              name: 'page',
              required: true,
              type: 'number',
              description: 'The page shown, counted from 1.',
            },
            {
              name: 'pageSize',
              required: true,
              type: 'number',
              description: 'How many records are on a page.',
            },
            {
              name: 'total',
              required: true,
              type: 'number',
              description: 'How many records there are in all.',
            },
            {
              name: 'onPageChange',
              required: true,
              type: '(page) => void',
              description: 'Runs when another page is chosen.',
            },
            {
              name: 'label',
              type: 'string',
              defaultValue: "'Pagination'",
              description: 'Names it for screen readers.',
            },
          ]}
        />
        <p>
          On the first and last page, Previous and Next keep the focus when they
          turn off, so the keyboard stays in place.
        </p>
      </section>
    </>
  );
}

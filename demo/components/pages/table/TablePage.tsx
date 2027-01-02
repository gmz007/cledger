import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Selection } from './demos/Selection';
import selectionCode from './demos/Selection.tsx?raw';
import { Compact } from './demos/Compact';
import compactCode from './demos/Compact.tsx?raw';
import { Paged } from './demos/Paged';
import pagedCode from './demos/Paged.tsx?raw';
import { ServerPages } from './demos/ServerPages';
import serverPagesCode from './demos/ServerPages.tsx?raw';
import { Links } from './demos/Links';
import linksCode from './demos/Links.tsx?raw';
import { Empty } from './demos/Empty';
import emptyCode from './demos/Empty.tsx?raw';

export function TablePage() {
  return (
    <>
      <h1>Table</h1>
      <p className="lead">Dense rows with sorting and selection.</p>
      <CodeBlock code="import { Table } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it for records that people scan and compare.</li>
          <li>Use compact for logs and other long lists of single lines.</li>
          <li>
            Put the ID under the name with detail, and use mono for numbers.
          </li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="full"
            title="Sorting and selection"
            description="Click Account or Seats to sort. Shift+click a checkbox to select a range."
            code={selectionCode}
          >
            <Selection />
          </Example>
          <Example
            layout="full"
            title="Compact, with a fixed header"
            description="The rows scroll under the header."
            code={compactCode}
          >
            <Compact />
          </Example>
          <Example
            layout="full"
            title="Pages and loading"
            description="Sorting covers all pages. Turn on Loading to see the rows keep their place."
            code={pagedCode}
          >
            <Paged />
          </Example>
          <Example
            layout="full"
            title="Pages from a server"
            description="For long lists. The app loads one page at a time, and the server does the sorting."
            code={serverPagesCode}
          >
            <ServerPages />
          </Example>
          <Example
            layout="full"
            title="Links"
            description="Hold Ctrl, or Command on a Mac, and click to open one in a new tab."
            code={linksCode}
          >
            <Links />
          </Example>
          <Example
            layout="full"
            title="Empty"
            description="Say what belongs here and how to add it."
            code={emptyCode}
          >
            <Empty />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <h3 className="options-name">Table</h3>
        <PropsTable
          rows={[
            {
              name: 'label',
              required: true,
              type: 'string',
              description: 'Names the table for screen readers.',
            },
            {
              name: 'columns',
              required: true,
              type: 'TableColumn[]',
              description: 'What to show, in order.',
            },
            {
              name: 'data',
              required: true,
              type: 'Row[]',
              description:
                'The records, or those of one page if there is a total.',
            },
            {
              name: 'rowKey',
              required: true,
              type: '(row) => string',
              description: 'Returns a unique key for a row.',
            },
            {
              name: 'onNavigate',
              type: '(href) => void',
              description:
                'Opens the href of a column with your router, in place of a page load.',
            },
            {
              name: 'density',
              type: "'default' | 'compact'",
              defaultValue: "'default'",
              description:
                'Row height: 43px or 37px, and 51px with a second line. Each is 6px less in a compact app.',
            },
            {
              name: 'maxHeight',
              type: 'number | string',
              description: 'Limits the height and keeps the header in view.',
            },
            {
              name: 'empty',
              type: 'ReactNode',
              defaultValue: "'No records'",
              description:
                'Shown when there are no rows, such as an EmptyState.',
            },
            {
              name: 'loading',
              type: 'boolean',
              description: 'Shows grey bars in place of the rows.',
            },
            {
              name: 'loadingRows',
              type: 'number',
              defaultValue: '7',
              description:
                'How many rows of bars to show until the number of records is known. With pages, a full page by default.',
            },
            {
              name: 'pageSize',
              type: 'number',
              description: 'How many rows to show at a time. Adds the pages.',
            },
            {
              name: 'page',
              type: 'number',
              description:
                'The page shown. Set it to go back to page 1 when a filter changes.',
            },
            {
              name: 'onPageChange',
              type: '(page) => void',
              description: 'Runs when the page changes.',
            },
            {
              name: 'total',
              type: 'number',
              description:
                'How many records there are on all pages, when a server sends one page at a time.',
            },
            {
              name: 'sort',
              type: '{ key, direction } | null',
              description:
                "The order shown: a column's key, and 'ascending' or 'descending'. Null is the default order.",
            },
            {
              name: 'onSortChange',
              type: '(sort) => void',
              description:
                'Runs when someone picks another order. From a later page, onPageChange runs right after it with page 1.',
            },
            {
              name: 'selectedKeys',
              type: 'string[]',
              description: 'The selected rows. Adds the checkboxes.',
            },
            {
              name: 'onSelectionChange',
              type: '(keys) => void',
              description: 'Runs when the selection changes.',
            },
            {
              name: 'selectionActions',
              type: 'ReactNode',
              description:
                'Buttons for the selected rows, above the table with their count.',
            },
          ]}
        />
        <h3 className="options-name">TableColumn</h3>
        <PropsTable
          rows={[
            {
              name: 'key',
              required: true,
              type: 'string',
              description:
                'The property to show. Anything but text and numbers needs render.',
            },
            {
              name: 'title',
              required: true,
              type: 'string',
              description: 'The column header.',
            },
            {
              name: 'hideTitle',
              type: 'boolean',
              defaultValue: 'false',
              description:
                'Leaves the title to screen readers, for a column of buttons.',
            },
            {
              name: 'render',
              type: '(row) => ReactNode',
              description: 'Shows something other than the plain value.',
            },
            {
              name: 'detail',
              type: '(row) => ReactNode',
              description: 'A smaller second line, such as an ID.',
            },
            {
              name: 'detailMono',
              type: 'boolean',
              defaultValue: 'true',
              description:
                'Uses the monospaced font for the second line. Turn it off for words.',
            },
            {
              name: 'compare',
              type: '(a, b) => number',
              description:
                'Orders two rows, and makes the column sortable. For rows that are all loaded.',
            },
            {
              name: 'sortable',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Makes the column sortable by the server.',
            },
            {
              name: 'href',
              type: '(row) => string | undefined',
              description:
                'Makes the value a link. Return undefined for a row without one.',
            },
            {
              name: 'onClick',
              type: '(row) => void',
              description:
                'Makes the value a button. Use href for what has an address.',
            },
            {
              name: 'mono',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Uses the monospaced font.',
            },
            {
              name: 'width',
              type: 'number | string',
              description: 'Any CSS width. Other columns share the rest.',
            },
          ]}
        />
        <p>
          Missing values, and a render that returns false, show as a dash, or as
          nothing in a column with hideTitle. Long values take more lines,
          except links and buttons. Those are cut off, so what they open should
          show the full value.
        </p>
        <p>
          With a total, the table shows data as it is. Filter and sort on the
          server, before it cuts out the page. The table keeps the last total
          while yours is undefined, so the pages stay in place while one loads
          or after it fails. If the page is gone, it asks for the last one
          through onPageChange.
        </p>
        <p>
          Sorting from a later page runs both onSortChange and onPageChange. If
          one state holds the order and the page, update it from its latest
          value, as the example does. Otherwise the second update undoes the
          first.
        </p>
        <p>
          If the first load fails, there is no total yet. Show an ErrorState in
          place of the table.
        </p>
        <p>
          Screen readers name the checkbox of a row after its first column, so
          put the name of the record there.
        </p>
        <p>
          Rows on other pages stay selected, and the checkbox in the header
          selects the page in view. Clear the selection when a filter changes,
          so that an action can’t reach a row that is hidden.
        </p>
        <p>
          In a narrow space the table scrolls sideways. A column without a width
          in pixels keeps at least 120px.
        </p>
        <p>
          When an action clears the selection, the focus moves to the checkbox
          that selects all rows.
        </p>
      </section>
    </>
  );
}

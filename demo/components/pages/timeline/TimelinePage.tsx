import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Empty } from './demos/Empty';
import emptyCode from './demos/Empty.tsx?raw';
import { Loading } from './demos/Loading';
import loadingCode from './demos/Loading.tsx?raw';
import { Record } from './demos/Record';
import recordCode from './demos/Record.tsx?raw';

export function TimelinePage() {
  return (
    <>
      <h1>Timeline</h1>
      <p className="lead">What happened to a record, in order.</p>
      <CodeBlock code="import { Timeline } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>
            Use it for the history of one record, or the latest events of an
            app.
          </li>
          <li>To search, filter or sort events, use a Table.</li>
          <li>
            Pass the newest event first. It stands out, the second less so, and
            the others are grey.
          </li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="full"
            title="History of a record"
            description="A line joins the events of a day. A problem has a red mark, however old it is."
            code={recordCode}
          >
            <Record />
          </Example>
          <Example
            layout="full"
            title="Loading"
            description="The bars are as tall as events of one day with a person and no detail."
            code={loadingCode}
          >
            <Loading />
          </Example>
          <Example
            layout="full"
            title="Nothing to show"
            description="Say what was looked for, such as the period."
            code={emptyCode}
          >
            <Empty />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <h3 className="options-name">Timeline</h3>
        <PropsTable
          rows={[
            {
              name: 'items',
              type: 'TimelineItem[]',
              description:
                'The events, newest first. Can be left out while they load.',
            },
            {
              name: 'empty',
              type: 'ReactNode',
              defaultValue: "'No activity'",
              description: 'Shown when there are no events.',
            },
            {
              name: 'loading',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Shows grey bars in place of the events.',
            },
            {
              name: 'loadingItems',
              type: 'number',
              defaultValue: '4',
              description: 'How many events to show bars for.',
            },
          ]}
        />
        <h3 className="options-name">TimelineItem</h3>
        <PropsTable
          rows={[
            {
              name: 'title',
              required: true,
              type: 'ReactNode',
              description: 'What happened. Can hold a link to the record.',
            },
            {
              name: 'date',
              required: true,
              type: 'string',
              description:
                'The day, such as “31 Aug 2026”. Shown once for the events that share it.',
            },
            {
              name: 'time',
              required: true,
              type: 'string',
              description: 'The time of day, such as “14:20”.',
            },
            {
              name: 'by',
              type: 'ReactNode',
              description: 'Who did it: a person, a customer or a service.',
            },
            {
              name: 'detail',
              type: 'ReactNode',
              description: 'A second line, such as the reason or what changed.',
            },
            {
              name: 'problem',
              type: 'string',
              description:
                'What went wrong, in a word or two. Also turns the mark red.',
            },
          ]}
        />
      </section>
    </>
  );
}

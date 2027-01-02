import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Form } from './demos/Form';
import formCode from './demos/Form.tsx?raw';
import { Process } from './demos/Process';
import processCode from './demos/Process.tsx?raw';

export function StepsPage() {
  return (
    <>
      <h1>Steps</h1>
      <p className="lead">
        How far someone is in a form, or a record in its process.
      </p>
      <CodeBlock code="import { Steps } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it for three to five steps that have a fixed order.</li>
          <li>
            Give the steps that are done an address, so that people can go back
            to change an answer.
          </li>
          <li>
            For sections that can be opened in any order, use Tabs or Sub-nav.
          </li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="full"
            title="Steps of a form"
            description="In a narrow space, only the current step shows its label."
            code={formCode}
          >
            <Form />
          </Example>
          <Example
            layout="full"
            title="Progress of a record"
            description="A problem has a red mark, in any step."
            code={processCode}
          >
            <Process />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <h3 className="options-name">Steps</h3>
        <PropsTable
          rows={[
            {
              name: 'label',
              required: true,
              type: 'string',
              description: 'Names the steps for screen readers.',
            },
            {
              name: 'items',
              required: true,
              type: 'StepItem[]',
              description: 'The steps, in order.',
            },
            {
              name: 'current',
              required: true,
              type: 'number',
              description:
                'The number of the current step, counted from 1. One more than there are steps means that all are done.',
            },
            {
              name: 'onNavigate',
              type: '(href) => void',
              description:
                'Opens a link with your router, in place of a page load.',
            },
          ]}
        />
        <h3 className="options-name">StepItem</h3>
        <PropsTable
          rows={[
            {
              name: 'label',
              required: true,
              type: 'string',
              description: 'The name of the step.',
            },
            {
              name: 'href',
              type: 'string',
              description:
                'Lets people go back to the step. The current step is never a link.',
            },
            {
              name: 'problem',
              type: 'boolean',
              defaultValue: 'false',
              description:
                'Marks a step in which something is missing or went wrong.',
            },
          ]}
        />
      </section>
    </>
  );
}

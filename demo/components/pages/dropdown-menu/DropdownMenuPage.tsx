import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Actions } from './demos/Actions';
import actionsCode from './demos/Actions.tsx?raw';

export function DropdownMenuPage() {
  return (
    <>
      <h1>Dropdown menu</h1>
      <p className="lead">A list of actions behind a button.</p>
      <CodeBlock code="import { DropdownMenu } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it for actions that don’t need a button of their own.</li>
          <li>Use Select to choose a value in a form.</li>
          <li>Put destructive actions last, after a divider.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            title="Actions"
            description="With a disabled item, a divider and a destructive item."
            code={actionsCode}
          >
            <Actions />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <h3 className="options-name">DropdownMenu</h3>
        <PropsTable
          rows={[
            {
              name: 'trigger',
              required: true,
              type: 'ReactElement',
              description: 'The button that opens the menu.',
            },
            {
              name: 'items',
              required: true,
              type: '(DropdownMenuItem | DropdownMenuDivider)[]',
              description: 'The actions, in order, with lines between them.',
            },
            {
              name: 'align',
              type: "'start' | 'end'",
              defaultValue: "'start'",
              description: 'Which edge of the button the menu lines up with.',
            },
          ]}
        />
        <h3 className="options-name">DropdownMenuItem</h3>
        <PropsTable
          rows={[
            {
              name: 'label',
              required: true,
              type: 'string',
              description: 'The action, as a verb.',
            },
            {
              name: 'onClick',
              required: true,
              type: '() => void',
              description: 'Runs when the item is chosen.',
            },
            {
              name: 'disabled',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Greys it out.',
            },
            {
              name: 'destructive',
              type: 'boolean',
              defaultValue: 'false',
              description:
                'Turns it red, for an action that removes something.',
            },
          ]}
        />
        <p>
          To put a line between items, add <code>{"{ type: 'divider' }"}</code>{' '}
          to the list.
        </p>
        <p>
          To explain the button, put the tooltip inside <code>trigger</code>:{' '}
          <code>{'trigger={<Tooltip …><Button …/></Tooltip>}'}</code>.
        </p>
        <p>The arrow keys move between items, and typing jumps to one.</p>
      </section>
    </>
  );
}

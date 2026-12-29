import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Changes } from './demos/Changes';
import changesCode from './demos/Changes.tsx?raw';
import { Counts } from './demos/Counts';
import countsCode from './demos/Counts.tsx?raw';

export function StatTilesPage() {
  return (
    <>
      <h1>Stat tiles</h1>
      <p className="lead">A row of headline numbers.</p>
      <CodeBlock code="import { StatTiles } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it above a list, for the few numbers that sum it up.</li>
          <li>Give the full number, and say what a change is compared with.</li>
          <li>Three or four tiles are enough.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="full"
            title="With changes"
            description="The colour says whether a change is good news."
            code={changesCode}
          >
            <Changes />
          </Example>
          <Example
            layout="full"
            title="Numbers only"
            description="They share the space equally."
            code={countsCode}
          >
            <Counts />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <h3 className="options-name">StatTiles</h3>
        <PropsTable
          rows={[
            {
              name: 'items',
              required: true,
              type: 'StatTile[]',
              description: 'The tiles, in order.',
            },
          ]}
        />
        <h3 className="options-name">StatTile</h3>
        <PropsTable
          rows={[
            {
              name: 'label',
              required: true,
              type: 'string',
              description: 'What is counted.',
            },
            {
              name: 'value',
              required: true,
              type: 'ReactNode',
              description: 'The number, formatted.',
            },
            {
              name: 'detail',
              type: 'ReactNode',
              description: 'A line below the number, such as its change.',
            },
            {
              name: 'trend',
              type: "'good' | 'bad'",
              description: 'Turns the detail green or red.',
            },
          ]}
        />
        <p>In a narrow space the tiles go two to a row.</p>
      </section>
    </>
  );
}

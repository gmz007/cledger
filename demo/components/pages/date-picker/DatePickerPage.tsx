import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { DueDate } from './demos/DueDate';
import dueDateCode from './demos/DueDate.tsx?raw';
import { Period } from './demos/Period';
import periodCode from './demos/Period.tsx?raw';
import { States } from './demos/States';
import statesCode from './demos/States.tsx?raw';

export function DatePickerPage() {
  return (
    <>
      <h1>Date picker</h1>
      <p className="lead">Picks a day or a range of days from a calendar.</p>
      <CodeBlock code="import { DatePicker, DateRangePicker } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use DatePicker for one day, such as when an invoice is due.</li>
          <li>Use DateRangePicker for a period, such as that of a report.</li>
          <li>
            For a day many years away, such as a birthday, use an Input with
            type="date", where it can be typed.
          </li>
          <li>Put it in a Field, so it has a label and a place for errors.</li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="stack"
            title="One day"
            description="Days before min can’t be chosen."
            code={dueDateCode}
          >
            <DueDate />
          </Example>
          <Example
            layout="stack"
            title="A range"
            description="Click From or To to choose that day. An earlier To than From swaps them."
            code={periodCode}
          >
            <Period />
          </Example>
          <Example
            layout="stack"
            title="States"
            description="Error and disabled."
            code={statesCode}
          >
            <States />
          </Example>
        </div>
      </section>

      <section>
        <h2>Keyboard</h2>
        <ul className="guidance">
          <li>The arrow keys move by a day or a week.</li>
          <li>Home and End move to the start and end of the week.</li>
          <li>
            Page Up and Page Down move by a month, or by a year with Shift.
          </li>
          <li>Enter chooses the day, and Escape closes the calendar.</li>
        </ul>
      </section>

      <section>
        <h2>Options</h2>
        <h3 className="options-name">DatePicker</h3>
        <PropsTable
          rows={[
            {
              name: 'value',
              type: 'string | null',
              description:
                'The chosen day, such as 2026-09-12. Null means no choice.',
            },
            {
              name: 'defaultValue',
              type: 'string',
              description:
                'The starting day, when the picker keeps its own state.',
            },
            {
              name: 'onChange',
              type: '(value) => void',
              description:
                'Runs when the day changes. The value is null when it is cleared.',
            },
            {
              name: 'min',
              type: 'string',
              description: 'The earliest day that can be chosen.',
            },
            {
              name: 'max',
              type: 'string',
              description: 'The latest day that can be chosen.',
            },
            {
              name: 'placeholder',
              type: 'string',
              defaultValue: "'Choose a date'",
              description: 'Shown while nothing is chosen.',
            },
            {
              name: 'disabled',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Blocks the picker and greys it out.',
            },
            {
              name: 'required',
              type: 'boolean',
              defaultValue: 'false',
              description:
                'Stops the form from being submitted without a choice, and hides Clear.',
            },
            {
              name: 'name',
              type: 'string',
              description: 'Sends the day under this name with a form.',
            },
            {
              name: 'aria-label',
              type: 'string',
              description: 'Names the picker when it isn’t in a Field.',
            },
            {
              name: 'className',
              type: 'string',
              description: 'Applies to the button, for setting its width.',
            },
          ]}
        />
        <h3 className="options-name">DateRangePicker</h3>
        <PropsTable
          rows={[
            {
              name: 'value',
              type: 'DateRange | null',
              description: 'The chosen range. Null means no choice.',
            },
            {
              name: 'defaultValue',
              type: 'DateRange',
              description:
                'The starting range, when the picker keeps its own state.',
            },
            {
              name: 'onChange',
              type: '(value) => void',
              description:
                'Runs when a whole range is chosen or changed. The value is null when it is cleared.',
            },
            {
              name: 'min',
              type: 'string',
              description: 'The earliest day that can be chosen.',
            },
            {
              name: 'max',
              type: 'string',
              description: 'The latest day that can be chosen.',
            },
            {
              name: 'placeholder',
              type: 'string',
              defaultValue: "'Choose a date'",
              description: 'Shown in each half without a date.',
            },
            {
              name: 'disabled',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Blocks the picker and greys it out.',
            },
            {
              name: 'required',
              type: 'boolean',
              defaultValue: 'false',
              description:
                'Stops the form from being submitted without a choice, and hides Clear.',
            },
            {
              name: 'fromName',
              type: 'string',
              description: 'Sends the first day under this name with a form.',
            },
            {
              name: 'toName',
              type: 'string',
              description: 'Sends the last day under this name with a form.',
            },
            {
              name: 'aria-label',
              type: 'string',
              description: 'Names the picker when it isn’t in a Field.',
            },
            {
              name: 'className',
              type: 'string',
              description:
                'Applies to the outer element, for setting its width.',
            },
          ]}
        />
        <h3 className="options-name">DateRange</h3>
        <PropsTable
          rows={[
            {
              name: 'from',
              required: true,
              type: 'string',
              description:
                'The first day, such as 2026-08-18. It is part of the range.',
            },
            {
              name: 'to',
              required: true,
              type: 'string',
              description: 'The last day. It is part of the range too.',
            },
          ]}
        />
        <p>
          Dates are text in the form 2026-09-12, without a time or time zone.
          Both pickers also accept a ref and other HTML attributes, such as id
          and onBlur. In DatePicker they go to the button, and in
          DateRangePicker to the element around both halves.
        </p>
      </section>
    </>
  );
}

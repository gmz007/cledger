import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Messages } from './demos/Messages';
import messagesCode from './demos/Messages.tsx?raw';
import { ErrorFocus } from './demos/ErrorFocus';
import errorFocusCode from './demos/ErrorFocus.tsx?raw';
import { Validation } from './demos/Validation';
import validationCode from './demos/Validation.tsx?raw';

export function FieldPage() {
  return (
    <>
      <h1>Field</h1>
      <p className="lead">
        A label, help text and error message for one control.
      </p>
      <CodeBlock code="import { Field, useErrorFocus } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>
            Wrap every control in a form with it, such as an Input, Select or
            DatePicker.
          </li>
          <li>Say what is wrong in the error, and how to fix it.</li>
          <li>Use a warning when the form can still be saved.</li>
          <li>
            Check a value when the person leaves the field, then on every
            change.
          </li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="stack"
            title="Messages"
            description="Help, error and warning."
            code={messagesCode}
          >
            <Messages />
          </Example>
          <Example
            layout="stack"
            title="Validation"
            description="Click into the field and out again to see the error, then fix it."
            code={validationCode}
          >
            <Validation />
          </Example>
          <Example
            layout="stack"
            title="After a failed check"
            description="Create the key without filling anything in. The focus goes to the first error."
            code={errorFocusCode}
          >
            <ErrorFocus />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <PropsTable
          rows={[
            {
              name: 'label',
              required: true,
              type: 'ReactNode',
              description: 'Names the control.',
            },
            {
              name: 'children',
              required: true,
              type: 'ReactNode',
              description:
                'One form control, such as an Input, Select or DatePicker.',
            },
            {
              name: 'help',
              type: 'ReactNode',
              description:
                'Guidance below the control. An error or warning replaces it.',
            },
            {
              name: 'error',
              type: 'ReactNode',
              description: 'What is wrong. Marks the control as invalid.',
            },
            {
              name: 'warning',
              type: 'ReactNode',
              description: 'A problem that doesn’t stop the form from saving.',
            },
            {
              name: 'required',
              type: 'boolean',
              defaultValue: 'false',
              description:
                'Shows the “Required” marker. The form does the checking.',
            },
            {
              name: 'className',
              type: 'string',
              description: 'Applies to the whole field, for setting its width.',
            },
          ]}
        />
        <p>
          An error replaces the help text and gives the control a red border. In
          high-contrast mode, which has no red, the message starts with an
          exclamation mark and the border is thicker.
        </p>
        <p>
          <code>useErrorFocus()</code> returns <code>formRef</code>, for the
          form, and <code>focusFirstError()</code>. Call that together with the
          state change that shows the errors, and the focus moves to the first
          of them.
        </p>
      </section>
    </>
  );
}

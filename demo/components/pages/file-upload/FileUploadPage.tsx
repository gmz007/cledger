import { CodeBlock } from '../../ui/CodeBlock';
import { Example } from '../../ui/Example';
import { PropsTable } from '../../ui/PropsTable';
import { Import } from './demos/Import';
import importCode from './demos/Import.tsx?raw';
import { States } from './demos/States';
import statesCode from './demos/States.tsx?raw';
import { Uploads } from './demos/Uploads';
import uploadsCode from './demos/Uploads.tsx?raw';

export function FileUploadPage() {
  return (
    <>
      <h1>File upload</h1>
      <p className="lead">Attaches files, by choosing or dropping them.</p>
      <CodeBlock code="import { FileUpload } from 'cledger';" />

      <section>
        <h2>When to use</h2>
        <ul className="guidance">
          <li>Use it to attach documents or to import a spreadsheet.</li>
          <li>
            It collects the files. Your app sends them, at once or with the rest
            of the form.
          </li>
          <li>Say in the help text which types and sizes it takes.</li>
          <li>
            Put it in a Field, so it has a label and a place for errors. Outside
            a Field, give it an aria-label.
          </li>
        </ul>
      </section>

      <section>
        <h2>Examples</h2>
        <div className="examples">
          <Example
            layout="stack"
            title="One file"
            description="Choosing another file replaces the first. Files that are not .csv are turned away."
            code={importCode}
          >
            <Import />
          </Example>
          <Example
            layout="stack"
            title="Several files, with progress"
            description="One is sent, one is on its way and one has failed."
            code={uploadsCode}
          >
            <Uploads />
          </Example>
          <Example
            layout="stack"
            title="Error and disabled"
            description="The error goes away once a file is attached."
            code={statesCode}
          >
            <States />
          </Example>
        </div>
      </section>

      <section>
        <h2>Options</h2>
        <PropsTable
          rows={[
            {
              name: 'value',
              type: 'File[]',
              description:
                'The chosen files. Leave it out to let the control keep them itself.',
            },
            {
              name: 'onChange',
              type: '(files) => void',
              description: 'Runs when files are added or removed.',
            },
            {
              name: 'multiple',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Takes more than one file.',
            },
            {
              name: 'accept',
              type: 'string',
              description:
                'The types to take, such as ".pdf, .png". Prefer extensions: the type a browser reports for a file can differ between computers.',
            },
            {
              name: 'maxSize',
              type: 'number',
              description:
                'The largest file to take, in bytes. 1 MB is 1024 × 1024.',
            },
            {
              name: 'uploadState',
              type: '(file) => { progress?, error? }',
              description:
                'How the upload of a file is going: the percentage that is sent, or why it failed.',
            },
            {
              name: 'disabled',
              type: 'boolean',
              defaultValue: 'false',
              description: 'Blocks adding and removing files.',
            },
            {
              name: 'className',
              type: 'string',
              description:
                'Applies to the whole control, for setting its width.',
            },
          ]}
        />
        <p>
          It also accepts a ref and the other attributes of the HTML file input,
          such as name and required. With a name, a surrounding form sends the
          files. The checks here are a help to people, so check the files again
          on the server.
        </p>
        <p>
          With <code>multiple</code>, a file that is already in the list is left
          out, and a message below says so. Two files count as the same when
          their name, size and date of change match. The contents aren’t
          compared, so a copy with another name is added. Without{' '}
          <code>multiple</code>, a new file replaces the one before.
        </p>
      </section>
    </>
  );
}

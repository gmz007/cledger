import { useState } from 'react';
import { Field, FileUpload, type UploadState } from 'cledger';

const sent = new File(['x'.repeat(217_000)], 'INV-20418.pdf');
const sending = new File(['x'.repeat(842_000)], 'INV-20419.pdf');
const failed = new File(['x'.repeat(1_468_000)], 'INV-20420.pdf');

// An app would keep this up to date while it sends the files.
const uploads = new Map<File, UploadState>([
  [sending, { progress: 64 }],
  [failed, { error: 'The upload failed. Trace 7f3a91c2.' }],
]);

export function Uploads() {
  const [files, setFiles] = useState([sent, sending, failed]);

  return (
    <Field label="Invoices" help="PDF, up to 10 MB each.">
      <FileUpload
        multiple
        accept=".pdf"
        maxSize={10 * 1024 * 1024}
        value={files}
        onChange={setFiles}
        uploadState={(file) => uploads.get(file)}
      />
    </Field>
  );
}

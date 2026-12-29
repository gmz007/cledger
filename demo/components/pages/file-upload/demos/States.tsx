import { useState } from 'react';
import { Field, FileUpload } from 'cledger';

export function States() {
  const [files, setFiles] = useState<File[]>([]);

  return (
    <>
      <Field
        label="Signed contract"
        required
        error={files.length === 0 && 'Attach the signed contract.'}
      >
        <FileUpload value={files} onChange={setFiles} />
      </Field>
      <Field label="Tax certificate" help="Only owners can change this.">
        <FileUpload disabled value={[]} onChange={() => {}} />
      </Field>
    </>
  );
}

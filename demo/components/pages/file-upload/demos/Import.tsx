import { Field, FileUpload } from 'cledger';

export function Import() {
  return (
    <Field label="Account list" help="A .csv file, up to 5 MB.">
      <FileUpload accept=".csv" maxSize={5 * 1024 * 1024} />
    </Field>
  );
}

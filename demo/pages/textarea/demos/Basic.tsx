import { Field, Textarea } from 'cledger';

export function Basic() {
  return (
    <>
      <Field label="Reason (internal)" help="Recorded in the audit log.">
        <Textarea placeholder="Why is the plan changing?" />
      </Field>
      <Field label="Closing note" error="Say why the account is closing.">
        <Textarea rows={2} />
      </Field>
    </>
  );
}

import { Collapsible, Field, Input } from 'cledger';

export function Basic() {
  return (
    <Collapsible title="Advanced settings">
      <form>
        <Field label="Webhook URL" help="Receives every event as it happens.">
          <Input type="url" placeholder="https://" />
        </Field>
        <Field label="Timeout" help="In seconds.">
          <Input defaultValue="30" />
        </Field>
      </form>
    </Collapsible>
  );
}

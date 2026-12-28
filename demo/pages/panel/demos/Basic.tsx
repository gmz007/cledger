import { Field, Input, Panel } from 'cledger';

export function Basic() {
  return (
    <Panel title="Billing contact" extra="Last changed 12 Aug 2026">
      <Field label="Email" help="Invoices and receipts go here.">
        <Input type="email" defaultValue="billing@meridian.example" />
      </Field>
    </Panel>
  );
}

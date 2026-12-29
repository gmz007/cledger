import { Collapsible, Panel } from 'cledger';

export function Stacked() {
  return (
    <Panel title="Billing questions" flush>
      <Collapsible title="When are invoices sent?" defaultOpen>
        On the first working day of the month, to the billing contact.
      </Collapsible>
      <Collapsible title="What happens when a payment fails?">
        The card is tried again after three days, then the billing contact gets
        an email.
      </Collapsible>
      <Collapsible title="Can I change the currency?">
        Only before the first invoice. After that, contact support.
      </Collapsible>
    </Panel>
  );
}

import { Checkbox } from 'cledger';

export function States() {
  return (
    <>
      <Checkbox>Email the account owner</Checkbox>
      <Checkbox defaultChecked>Prorate the current invoice</Checkbox>
      <Checkbox disabled>Apply to archived accounts</Checkbox>
      <Checkbox help="For seats added since the last invoice.">
        Send a separate invoice
      </Checkbox>
    </>
  );
}

import { Switch } from 'cledger';

export function Settings() {
  return (
    <>
      <Switch
        defaultChecked
        help="Everyone signs in with Okta. Password sign-in is off."
      >
        Require single sign-on
      </Switch>
      <Switch help="Members can create keys with their own permissions.">
        Allow personal API keys
      </Switch>
      <Switch disabled help="Available on the Enterprise plan.">
        Restrict sign-in by IP address
      </Switch>
    </>
  );
}

import { Switch } from 'cledger';

export function WithError() {
  return (
    <Switch
      help="Copies all records once a day."
      error="Backups need the Enterprise plan. Upgrade to turn them on."
    >
      Daily backups
    </Switch>
  );
}

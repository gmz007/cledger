import { useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import {
  Banner,
  Button,
  ConfirmDialog,
  Field,
  Input,
  PageHeader,
  Panel,
  Select,
  Switch,
  useToast,
} from 'cledger';
import {
  currencyOptions,
  digestOptions,
  findErrors,
  fiscalYearOptions,
  regionOptions,
  renewalAlertOptions,
  timeoutOptions,
  type Settings,
} from './settings';

export function SettingsScreen(props: {
  saved: Settings;
  draft: Settings;
  onChange: (draft: Settings) => void;
  onSave: (settings: Settings) => void;
  onDeleteWorkspace: () => void;
}) {
  const { saved, draft, onChange, onSave, onDeleteWorkspace } = props;
  // A field shows its error once it has been left, or after a failed save.
  const [visited, setVisited] = useState<(keyof Settings)[]>([]);
  const [saveFailed, setSaveFailed] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const toast = useToast();

  const errors = findErrors(draft);
  const isValid = Object.keys(errors).length === 0;
  const hasChanges = Object.keys(saved).some(
    (key) => saved[key as keyof Settings] !== draft[key as keyof Settings],
  );

  const change = (part: Partial<Settings>) => onChange({ ...draft, ...part });
  const visit = (name: keyof Settings) => setVisited([...visited, name]);
  const errorOf = (name: keyof Settings) =>
    (saveFailed || visited.includes(name)) && errors[name];

  function clearErrors() {
    setVisited([]);
    setSaveFailed(false);
  }

  function save(form: HTMLFormElement) {
    if (!isValid) {
      // Marks the fields, then goes to the first one that needs a correction.
      flushSync(() => setSaveFailed(true));
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    onSave(draft);
    clearErrors();
    toast.show({ status: 'success', title: 'Settings saved' });
  }

  return (
    <>
      <PageHeader
        title="Settings"
        description="Applies to every account in the workspace"
      />
      <form
        className="stack"
        onSubmit={(event) => {
          event.preventDefault();
          save(event.currentTarget);
        }}
      >
        {saveFailed && !isValid && (
          <Banner status="error" title="The settings weren’t saved">
            Correct the marked fields and save again.
          </Banner>
        )}
        <Panel title="Workspace">
          <div className="settings-fields">
            <Field
              label="Workspace name"
              required
              error={errorOf('workspaceName')}
            >
              <Input
                value={draft.workspaceName}
                onChange={(event) =>
                  change({ workspaceName: event.target.value })
                }
                onBlur={() => visit('workspaceName')}
              />
            </Field>
            <Field label="Primary region">
              <Select
                options={regionOptions}
                value={draft.region}
                onChange={(region) => change({ region })}
              />
            </Field>
            <Field label="Fiscal year starts">
              <Select
                options={fiscalYearOptions}
                value={draft.fiscalYearStart}
                onChange={(fiscalYearStart) => change({ fiscalYearStart })}
              />
            </Field>
            <Field label="Default currency">
              <Select
                options={currencyOptions}
                value={draft.currency}
                onChange={(currency) => change({ currency })}
              />
            </Field>
          </div>
        </Panel>
        <Panel title="Access and security">
          <div className="stack">
            <Switch
              checked={draft.singleSignOn}
              onChange={(event) =>
                change({ singleSignOn: event.target.checked })
              }
              help="All members sign in with Okta. Passwords stop working."
            >
              Enforce single sign-on
            </Switch>
            <Switch
              checked={draft.twoFactor}
              onChange={(event) => change({ twoFactor: event.target.checked })}
              help="Applies to the 14 members with an Administrator or Billing role."
            >
              Require two-factor for admins
            </Switch>
            <Switch
              checked={draft.personalTokens}
              onChange={(event) =>
                change({ personalTokens: event.target.checked })
              }
              help="Members can create tokens with their own permissions."
            >
              Allow personal API tokens
            </Switch>
            <div className="settings-fields">
              <Field
                label="Session timeout"
                help="Idle sessions are signed out automatically."
              >
                <Select
                  options={timeoutOptions}
                  value={draft.sessionTimeout}
                  onChange={(sessionTimeout) => change({ sessionTimeout })}
                />
              </Field>
            </div>
          </div>
        </Panel>
        <Panel title="Notifications">
          <div className="settings-fields">
            <Field label="Renewal alerts">
              <Select
                options={renewalAlertOptions}
                value={draft.renewalAlerts}
                onChange={(renewalAlerts) => change({ renewalAlerts })}
              />
            </Field>
            <Field label="Recipient" required error={errorOf('recipients')}>
              <Input
                type="text"
                inputMode="email"
                value={draft.recipients}
                onChange={(event) => change({ recipients: event.target.value })}
                onBlur={() => visit('recipients')}
              />
            </Field>
            <Field label="Weekly digest">
              <Select
                options={digestOptions}
                value={draft.weeklyDigest}
                onChange={(weeklyDigest) => change({ weeklyDigest })}
              />
            </Field>
          </div>
        </Panel>
        {hasChanges && (
          <SaveBar>
            <Button
              onClick={() => {
                onChange(saved);
                clearErrors();
              }}
            >
              Discard
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={saveFailed && !isValid}
            >
              Save changes
            </Button>
          </SaveBar>
        )}
      </form>
      <Panel title="Danger zone" danger>
        <div className="danger-row">
          <p>Permanently removes all accounts, tickets and settings.</p>
          <Button variant="destructive" onClick={() => setDeleting(true)}>
            Delete workspace
          </Button>
        </div>
      </Panel>

      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        onConfirm={() => {
          setDeleting(false);
          clearErrors();
          onDeleteWorkspace();
        }}
        title="Delete workspace"
        description={saved.workspaceName}
        warning={{
          title: 'This cannot be undone',
          description: 'In this demo, it brings back the first records.',
        }}
        confirmText={saved.workspaceName}
        confirmTextLabel="Type the workspace name to confirm"
        confirmLabel="Delete workspace"
      />
    </>
  );
}

/** Stays at the bottom of the window while there are unsaved changes. */
function SaveBar({ children }: { children: ReactNode }) {
  return (
    <div className="save-bar" role="group" aria-label="Unsaved changes">
      <p>Unsaved changes</p>
      {children}
    </div>
  );
}

import { Field, Input, Panel, Select } from 'cledger';
import { AuthenticationFields } from './AuthenticationFields';
import {
  currencyOptions,
  digestOptions,
  fiscalYearOptions,
  regionOptions,
  renewalAlertOptions,
  type FieldsProps,
  type SectionId,
} from './settings';

/** The fields of a section. API & integrations and Danger zone have none. */
export function SettingsFields(props: FieldsProps & { section: SectionId }) {
  const { section, ...fields } = props;
  switch (section) {
    case 'general':
      return <GeneralFields {...fields} />;
    case 'authentication':
      return <AuthenticationFields {...fields} />;
    case 'notifications':
      return <NotificationFields {...fields} />;
    case 'data-residency':
      return <DataResidencyFields {...fields} />;
    case 'billing-contact':
      return <BillingContactFields {...fields} />;
    default:
      return null;
  }
}

function GeneralFields({ draft, onChange, onVisit, errorOf }: FieldsProps) {
  return (
    <Panel title="Workspace">
      <div className="settings-fields">
        <Field label="Workspace name" required error={errorOf('workspaceName')}>
          <Input
            value={draft.workspaceName}
            onChange={(event) =>
              onChange({ workspaceName: event.target.value })
            }
            onBlur={() => onVisit('workspaceName')}
          />
        </Field>
        <Field label="Fiscal year starts">
          <Select
            options={fiscalYearOptions}
            value={draft.fiscalYearStart}
            onChange={(fiscalYearStart) => onChange({ fiscalYearStart })}
          />
        </Field>
        <Field label="Default currency">
          <Select
            options={currencyOptions}
            value={draft.currency}
            onChange={(currency) => onChange({ currency })}
          />
        </Field>
      </div>
    </Panel>
  );
}

function NotificationFields(props: FieldsProps) {
  const { draft, onChange, onVisit, errorOf } = props;
  return (
    <Panel title="Notifications">
      <div className="settings-fields">
        <Field label="Renewal alerts">
          <Select
            options={renewalAlertOptions}
            value={draft.renewalAlerts}
            onChange={(renewalAlerts) => onChange({ renewalAlerts })}
          />
        </Field>
        <Field label="Recipient" required error={errorOf('alertRecipient')}>
          <Input
            inputMode="email"
            value={draft.alertRecipient}
            onChange={(event) =>
              onChange({ alertRecipient: event.target.value })
            }
            onBlur={() => onVisit('alertRecipient')}
          />
        </Field>
        <Field label="Weekly digest">
          <Select
            options={digestOptions}
            value={draft.weeklyDigest}
            onChange={(weeklyDigest) => onChange({ weeklyDigest })}
          />
        </Field>
      </div>
    </Panel>
  );
}

function DataResidencyFields({ draft, onChange }: FieldsProps) {
  return (
    <Panel title="Data residency">
      <div className="settings-fields">
        <Field
          label="Primary region"
          help="Records and backups are stored in this region."
        >
          <Select
            options={regionOptions}
            value={draft.region}
            onChange={(region) => onChange({ region })}
          />
        </Field>
      </div>
    </Panel>
  );
}

function BillingContactFields(props: FieldsProps) {
  const { draft, onChange, onVisit, errorOf } = props;
  return (
    <Panel title="Billing contact">
      <div className="settings-fields">
        <Field label="Name" required error={errorOf('billingName')}>
          <Input
            value={draft.billingName}
            onChange={(event) => onChange({ billingName: event.target.value })}
            onBlur={() => onVisit('billingName')}
          />
        </Field>
        <Field
          label="Email"
          help="Invoices are sent here."
          required
          error={errorOf('billingEmail')}
        >
          <Input
            inputMode="email"
            value={draft.billingEmail}
            onChange={(event) => onChange({ billingEmail: event.target.value })}
            onBlur={() => onVisit('billingEmail')}
          />
        </Field>
      </div>
    </Panel>
  );
}

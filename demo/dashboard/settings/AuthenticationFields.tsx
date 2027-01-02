import { useState } from 'react';
import {
  Checkbox,
  DescriptionList,
  Field,
  FileUpload,
  Input,
  Panel,
  Select,
  Skeleton,
} from 'cledger';
import { uploadCertificate } from '../api/settings';
import { fieldError, useChange } from '../../shared/useChange';
import { daysBetween, formatDate } from '../../shared/dates';
import { today } from '../shared/today';
import { countOf } from '../../shared/format';
import { LoadingField } from '../../shared/loading';
import { timeoutOptions, type FieldsProps } from './settings';
import { syncIntervalOptions, type Certificate } from './singleSignOn';
import { useAddressCheck } from './useAddressCheck';

export function AuthenticationFields(props: FieldsProps) {
  return (
    <div className="stack">
      <AccessPanel {...props} />
      <IdentityProviderPanel {...props} />
      <DirectoryPanel {...props} />
      <SessionPanel {...props} />
    </div>
  );
}

/** The same panels, with a bar in place of every field. */
export function LoadingAuthentication() {
  const loadingFields = (count: number) =>
    Array.from({ length: count }, (_, index) => (
      <LoadingField key={index} help />
    ));
  return (
    <div className="stack" aria-busy="true">
      <Panel title="Access">
        <div className="stack">
          <Skeleton height="calc(var(--cl-space-6) + 31px)" />
          <Skeleton height="calc(var(--cl-space-6) + 31px)" />
          <Skeleton height="calc(var(--cl-space-6) + 31px)" />
        </div>
      </Panel>
      <Panel title="Identity provider" extra="SAML 2.0">
        <div className="stack">
          <div className="settings-fields">{loadingFields(2)}</div>
          {loadingFields(1)}
          <Skeleton height={37} />
          <Skeleton height="calc(2 * var(--cl-space-16) + 2 * var(--cl-space-6) + 49px)" />
        </div>
      </Panel>
      <Panel title="Member directory" extra="SCIM 2.0">
        <div className="settings-fields">{loadingFields(2)}</div>
      </Panel>
      <Panel title="Sessions">
        <div className="settings-fields">{loadingFields(3)}</div>
      </Panel>
    </div>
  );
}

function AccessPanel({ draft, onChange, errorOf }: FieldsProps) {
  return (
    <Panel title="Access">
      <div className="stack">
        <Checkbox
          checked={draft.singleSignOn}
          onChange={(event) => onChange({ singleSignOn: event.target.checked })}
          help={`All members sign in with ${draft.providerName}. Only administrators can still use a password.`}
          error={errorOf('singleSignOn')}
        >
          Enforce single sign-on
        </Checkbox>
        <Checkbox
          checked={draft.twoFactor}
          onChange={(event) => onChange({ twoFactor: event.target.checked })}
          help="Applies to members with the role Administrator."
        >
          Require two-factor for admins
        </Checkbox>
        <Checkbox
          checked={draft.personalTokens}
          onChange={(event) =>
            onChange({ personalTokens: event.target.checked })
          }
          help="Members can create tokens with their own permissions."
        >
          Allow personal API tokens
        </Checkbox>
      </div>
    </Panel>
  );
}

function IdentityProviderPanel(props: FieldsProps) {
  const { draft, onChange, onVisit, errorOf } = props;
  const metadata = useAddressCheck('metadata', draft.metadataUrl);

  return (
    <Panel title="Identity provider" extra="SAML 2.0">
      <div className="stack">
        <div className="settings-fields">
          <Field
            label="Provider name"
            required
            help="Shown on the sign-in page."
            error={errorOf('providerName')}
          >
            <Input
              value={draft.providerName}
              onChange={(event) =>
                onChange({ providerName: event.target.value })
              }
              onBlur={() => onVisit('providerName')}
            />
          </Field>
          <Field label="Entity ID" help="Enter this at the identity provider.">
            <Input mono readOnly value="urn:meridian:sp:prod" />
          </Field>
        </div>
        <Field
          label="Metadata URL"
          required
          help={
            metadata.isChecking
              ? 'Checking the address…'
              : 'The address at the provider that ends in /metadata.'
          }
          warning={metadata.isUnknown && 'The address couldn’t be checked.'}
          error={errorOf('metadataUrl') ?? metadata.problem}
        >
          <Input
            mono
            inputMode="url"
            value={draft.metadataUrl}
            success={metadata.isVerified ? 'Verified' : undefined}
            onChange={(event) => onChange({ metadataUrl: event.target.value })}
            onBlur={() => {
              metadata.onBlur();
              onVisit('metadataUrl');
            }}
          />
        </Field>
        <CertificateFields
          certificate={draft.certificate}
          onChange={(certificate) => onChange({ certificate })}
        />
      </div>
    </Panel>
  );
}

function CertificateFields(props: {
  certificate: Certificate;
  onChange: (certificate: Certificate) => void;
}) {
  const { certificate, onChange } = props;
  const [files, setFiles] = useState<File[]>([]);
  const upload = useChange(uploadCertificate);
  const daysLeft = daysBetween(today, certificate.expires);

  return (
    <>
      <DescriptionList
        items={[
          {
            label: 'Signing certificate',
            value: certificate.fileName,
            mono: true,
          },
          { label: 'SHA-256', value: certificate.fingerprint, mono: true },
          {
            label: 'Expires',
            value: formatDate(certificate.expires),
            mono: true,
          },
        ]}
      />
      <Field
        label="New certificate"
        help="A .pem file from the identity provider. It is used once the settings are saved."
        warning={
          daysLeft <= 30 &&
          `The certificate expires in ${countOf(daysLeft, 'day')}. Replace it before then, or nobody can sign in.`
        }
        error={fieldError(upload.error)}
      >
        <FileUpload
          accept=".pem"
          maxSize={100_000}
          value={files}
          onChange={(chosen) => {
            setFiles(chosen);
            upload.reset();
            const file = chosen[0];
            if (!file) return;
            upload.run(file, {
              onSuccess: (uploaded) => {
                onChange(uploaded);
                setFiles([]);
              },
            });
          }}
        />
      </Field>
    </>
  );
}

function DirectoryPanel(props: FieldsProps) {
  const { draft, onChange, onVisit, errorOf } = props;
  const scim = useAddressCheck('scim', draft.scimUrl);

  return (
    <Panel title="Member directory" extra="SCIM 2.0">
      <div className="settings-fields">
        <Field
          label="SCIM base URL"
          required
          help={
            scim.isChecking
              ? 'Checking the address…'
              : 'Members are added and removed from here.'
          }
          warning={scim.isUnknown && 'The address couldn’t be checked.'}
          error={errorOf('scimUrl') ?? scim.problem}
        >
          <Input
            mono
            inputMode="url"
            value={draft.scimUrl}
            success={scim.isVerified ? 'Verified' : undefined}
            onChange={(event) => onChange({ scimUrl: event.target.value })}
            onBlur={() => {
              scim.onBlur();
              onVisit('scimUrl');
            }}
          />
        </Field>
        <Field
          label="Sync"
          help={
            scim.isVerified
              ? 'Someone who leaves loses access at the next sync.'
              : 'Locked until the address is verified.'
          }
        >
          <Select
            options={syncIntervalOptions}
            value={draft.directorySync}
            disabled={!scim.isVerified}
            onChange={(directorySync) => onChange({ directorySync })}
          />
        </Field>
      </div>
    </Panel>
  );
}

function SessionPanel({ draft, onChange, onVisit, errorOf }: FieldsProps) {
  return (
    <Panel title="Sessions">
      <div className="settings-fields">
        <Field
          label="Session lifetime"
          required
          help="In minutes. Everyone signs in again after this."
          error={errorOf('sessionLifetime')}
        >
          <Input
            mono
            inputMode="numeric"
            value={draft.sessionLifetime}
            onChange={(event) =>
              onChange({ sessionLifetime: event.target.value })
            }
            onBlur={() => onVisit('sessionLifetime')}
          />
        </Field>
        <Field
          label="Session timeout"
          help="Idle sessions are signed out automatically."
        >
          <Select
            options={timeoutOptions}
            value={draft.sessionTimeout}
            onChange={(sessionTimeout) => onChange({ sessionTimeout })}
          />
        </Field>
        <Field
          label="Recovery contact"
          required
          help="Can let people in when the identity provider is down."
          error={errorOf('recoveryContact')}
        >
          <Input
            inputMode="email"
            value={draft.recoveryContact}
            onChange={(event) =>
              onChange({ recoveryContact: event.target.value })
            }
            onBlur={() => onVisit('recoveryContact')}
          />
        </Field>
      </div>
    </Panel>
  );
}

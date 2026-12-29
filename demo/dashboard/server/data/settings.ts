import type { Settings } from '../../settings/settings';

export const initialSettings: Settings = {
  workspaceName: 'Meridian Operations',
  region: 'eu-west',
  fiscalYearStart: 'february',
  currency: 'usd',
  singleSignOn: true,
  providerName: 'Okta',
  metadataUrl: 'https://meridian.okta.example/app/exk1f9/sso/saml/metadata',
  certificate: {
    fileName: 'meridian-prod.pem',
    fingerprint: '4f:a2:9c:11:e8',
    expires: '2026-09-21',
  },
  scimUrl: 'https://meridian.okta.example/scim/v2',
  directorySync: '60',
  sessionLifetime: '720',
  recoveryContact: 'r.adeyemi@meridian.example',
  twoFactor: true,
  personalTokens: false,
  sessionTimeout: '8',
  renewalAlerts: '30-14-7',
  alertRecipient: 'ops-leads@meridian.example',
  weeklyDigest: 'monday',
  billingName: 'M. Coyle',
  billingEmail: 'billing@meridian.example',
};

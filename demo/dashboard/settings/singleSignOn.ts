/** The certificate that the identity provider signs its answers with. */
export interface Certificate {
  fileName: string;
  /** The start of its SHA-256 hash. */
  fingerprint: string;
  expires: string;
}

/** The addresses that are tried out as soon as they are entered. */
export type AddressKind = 'metadata' | 'scim';

/** What is wrong with an address, or null when it works. */
export interface AddressCheck {
  problem: string | null;
}

export const looksLikeAddress = (value: string) =>
  /^https:\/\/[^\s/]+\.[^\s/]+(\/\S*)?$/.test(value.trim());

export const syncIntervalOptions = [
  { value: '15', label: 'Every 15 minutes' },
  { value: '60', label: 'Every hour' },
  { value: '1440', label: 'Every day' },
];

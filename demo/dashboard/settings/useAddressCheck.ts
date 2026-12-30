import { useState } from 'react';
import { findAddressProblem } from '../api/settings';
import { useLoad } from '../../shared/useLoad';
import { looksLikeAddress, type AddressKind } from './singleSignOn';

/** Tries an address out when its field is left, and says how that went. */
export function useAddressCheck(kind: AddressKind, address: string) {
  const [entered, setEntered] = useState(address);
  const isEntered = entered === address && looksLikeAddress(address);
  const {
    data: problem,
    isLoading,
    error,
  } = useLoad(
    async () => (isEntered ? findAddressProblem(kind, entered) : undefined),
    [isEntered, kind, entered],
  );

  return {
    problem: (isEntered && problem) || undefined,
    isVerified: isEntered && problem === null,
    isChecking: isEntered && isLoading,
    /** The check itself failed, which says nothing about the address. */
    isUnknown: isEntered && error !== undefined,
    onBlur: () => setEntered(address),
  };
}

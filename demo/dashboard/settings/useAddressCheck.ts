import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { addressCheckQuery } from '../api/api';
import { looksLikeAddress, type AddressKind } from './singleSignOn';

/** Tries an address out when its field is left, and says how that went. */
export function useAddressCheck(kind: AddressKind, address: string) {
  const [entered, setEntered] = useState(address);
  const isEntered = entered === address && looksLikeAddress(address);
  const { data, isLoading, isError } = useQuery({
    ...addressCheckQuery(kind, entered),
    enabled: isEntered,
  });

  return {
    problem: (isEntered && data?.problem) || undefined,
    isVerified: isEntered && data?.problem === null,
    isChecking: isEntered && isLoading,
    /** The check itself failed, which says nothing about the address. */
    isUnknown: isEntered && isError,
    onBlur: () => setEntered(address),
  };
}

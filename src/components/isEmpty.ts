import type { ReactNode } from 'react';

/**
 * Whether React shows nothing for a value, such as the false of
 * `count > 0 && …`. A zero is not empty.
 */
export function isEmpty(value: ReactNode) {
  return (
    value === null ||
    value === undefined ||
    value === '' ||
    typeof value === 'boolean'
  );
}

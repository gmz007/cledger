import { useEffect } from 'react';

/** Has the browser ask before a reload or a closed tab loses changes. */
export function useWarnBeforeLeaving(hasChanges: boolean) {
  useEffect(() => {
    if (!hasChanges) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [hasChanges]);
}

import { useSyncExternalStore } from 'react';

// Pages live after the # so the built site works on any static host.
const readPath = () => window.location.hash.slice(1) || '/';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

export const usePath = () => useSyncExternalStore(subscribe, readPath);

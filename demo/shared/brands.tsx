import { useSyncExternalStore, type ReactNode } from 'react';
import './brands.scss';

export interface Brand {
  name: string;
  /** What the Meridian demo calls itself under this brand. */
  appName: string;
  color?: string;
  sidebar?: string;
  font?: string;
  logo?: ReactNode;
  wordmark?: ReactNode;
}

const word = (text: string, family: string, extra: ReactNode) => (
  <svg height="18" width="135" viewBox="0 0 150 20">
    {extra}
    <text x="27" y="15" fill="#fff" fontSize="15" style={{ font: family }}>
      {text}
    </text>
  </svg>
);

const fern = (
  <>
    <circle cx="9" cy="10" r="9" fill="#7ddba8" />
    <path
      d="M5 14.5C5 9 8 6 13.5 5.5 13.500 11 10.500 14 5 14.500Z"
      fill="#0f3d2e"
    />
  </>
);
const sun = (
  <>
    <rect y="1" width="18" height="18" rx="9" fill="#ffb800" />
    <rect y="11" width="18" height="2" fill="#1b2a49" />
    <rect y="15" width="18" height="2" fill="#1b2a49" />
  </>
);

export const brands: Record<string, Brand> = {
  none: { name: 'None', appName: 'Meridian' },
  fernway: {
    name: 'Fernway',
    appName: 'Fernway',
    color: '#00875a',
    sidebar: '#0f3d2e',
    logo: (
      <svg width="18" height="19" viewBox="0 0 18 19">
        {fern}
      </svg>
    ),
    wordmark: word('fernway', 'italic 700 17px Georgia, serif', fern),
  },
  kestrel: {
    name: 'Kestrel',
    appName: 'Kestrel',
    color: '#d7263d',
    sidebar: '#7a1420',
    logo: (
      <svg width="18" height="18" viewBox="0 0 18 18">
        <path d="M0 2 18 0 9 8 11 18Z" fill="#fff" />
      </svg>
    ),
  },
  solara: {
    name: 'Solara',
    appName: 'Solara',
    color: '#ffb800',
    sidebar: '#1b2a49',
    font: 'Montserrat Variable',
    logo: (
      <svg width="18" height="19" viewBox="0 0 18 19">
        {sun}
      </svg>
    ),
  },
  own: {
    name: 'Your own',
    appName: 'Meridian',
    color: '#6d28d9',
    sidebar: '#2e1065',
  },
};

interface Choice {
  id: string;
  color: string;
  sidebar: string;
  montserrat: boolean;
}

const storageKey = 'cledger-trial-brand';
const first: Choice = {
  id: 'fernway',
  color: brands.own!.color!,
  sidebar: brands.own!.sidebar!,
  montserrat: false,
};

function saved(): Choice {
  try {
    const text = localStorage.getItem(storageKey);
    const choice = text ? { ...first, ...(JSON.parse(text) as Choice) } : first;
    return choice.id in brands ? choice : first;
  } catch {
    return first;
  }
}

let current = saved();
const listeners = new Set<() => void>();

function brandOf(choice: Choice): Brand {
  const brand = brands[choice.id]!;
  return choice.id === 'own'
    ? {
        ...brand,
        color: choice.color,
        sidebar: choice.sidebar,
        font: choice.montserrat ? 'Montserrat Variable' : undefined,
      }
    : brand;
}

// This is all that an app would do.
function apply({ color, sidebar, font }: Brand) {
  const { style } = document.documentElement;
  style.setProperty('--cl-brand-color', color ?? '');
  style.setProperty('--cl-brand-sidebar', sidebar ?? '');
  style.setProperty('--cl-brand-font', font ? `'${font}'` : '');
}

apply(brandOf(current));

export function chooseBrand(change: Partial<Choice>) {
  current = { ...current, ...change };
  apply(brandOf(current));
  try {
    localStorage.setItem(storageKey, JSON.stringify(current));
  } catch {
    // Blocked by the browser.
  }
  for (const listener of listeners) listener();
}

export function useBrand() {
  const choice = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
  );
  return { choice, brand: brandOf(choice) };
}

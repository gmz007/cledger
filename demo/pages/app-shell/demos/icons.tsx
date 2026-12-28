import type { ReactNode } from 'react';

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export const accountsIcon = (
  <Icon>
    <path d="M4 21V5.5A1.5 1.5 0 0 1 5.5 4h8A1.5 1.5 0 0 1 15 5.5V21" />
    <path d="M15 10h3.5A1.5 1.5 0 0 1 20 11.5V21M2.5 21h19" />
    <path d="M7.5 8h4M7.5 12h4M7.5 16h4" />
  </Icon>
);

export const usageIcon = (
  <Icon>
    <path d="M3 21h18" />
    <rect x="5" y="12" width="3.5" height="6" />
    <rect x="10.25" y="6" width="3.5" height="12" />
    <rect x="15.5" y="9" width="3.5" height="9" />
  </Icon>
);

export const auditIcon = (
  <Icon>
    <path d="M5 4h14v16H5zM8.5 9h7M8.5 12.5h7M8.5 16h4" />
  </Icon>
);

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

export const overviewIcon = (
  <Icon>
    <path d="M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z" />
  </Icon>
);

export const accountsIcon = (
  <Icon>
    <path d="M4 21V5.5A1.5 1.5 0 0 1 5.5 4h8A1.5 1.5 0 0 1 15 5.5V21" />
    <path d="M15 10h3.5A1.5 1.5 0 0 1 20 11.5V21M2.5 21h19" />
    <path d="M7.5 8h4M7.5 12h4M7.5 16h4" />
  </Icon>
);

export const billingIcon = (
  <Icon>
    <rect x="2.5" y="5" width="19" height="14" rx="1.5" />
    <path d="M2.5 9.5h19M6 14.5h4" />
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

export const usersIcon = (
  <Icon>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3.5 20a5.5 5.5 0 0 1 11 0M16 5.4a3.2 3.2 0 0 1 0 5.2M17.5 14.6a5.5 5.5 0 0 1 3 5.4" />
  </Icon>
);

export const auditIcon = (
  <Icon>
    <path d="M5 4h14v16H5zM8.5 9h7M8.5 12.5h7M8.5 16h4" />
  </Icon>
);

export const supportIcon = (
  <Icon>
    <path d="M21 12.5a7.5 7.5 0 0 1-7.5 7.5H8l-4 3v-4.6A7.5 7.5 0 0 1 3 12.5 7.5 7.5 0 0 1 10.5 5h3a7.5 7.5 0 0 1 7.5 7.5Z" />
    <path d="M9 12h6" />
  </Icon>
);

export const settingsIcon = (
  <Icon>
    <path d="M3 7h11M18 7h3M3 17h5M12 17h9" />
    <circle cx="16" cy="7" r="2.2" />
    <circle cx="10" cy="17" r="2.2" />
  </Icon>
);

export const storyIcon = (
  <Icon>
    <path d="M12 6.5C10 5 7 4.5 3.5 4.5v13c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2v-13c-3.5 0-6.5.5-8.5 2zM12 6.5v13" />
  </Icon>
);

export const componentsIcon = (
  <Icon>
    <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9" />
  </Icon>
);

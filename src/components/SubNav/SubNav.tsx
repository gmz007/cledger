import type { ReactNode } from 'react';
import { followLink } from '../followLink.js';
import styles from './SubNav.module.scss';

export interface SubNavItem {
  label: string;
  href: string;
}

export interface SubNavProps {
  /** Names the menu for screen readers, such as "Settings". */
  label: string;
  items: readonly SubNavItem[];
  /** The `href` of the item to mark as current. */
  currentHref?: string;
  /** Opens a link with the app's router, in place of a page load. */
  onNavigate?: (href: string) => void;
  /** The section that is open, such as one or more Panels. */
  children: ReactNode;
}

/** A menu for the sections of one page, beside the section that is open. */
export function SubNav({
  label,
  items,
  currentHref,
  onNavigate,
  children,
}: SubNavProps) {
  return (
    <div className={styles.layout}>
      <nav aria-label={label}>
        <ul className={styles.items}>
          {items.map((item) => (
            <li key={item.href}>
              <a
                className={styles.item}
                href={item.href}
                aria-current={item.href === currentHref ? 'page' : undefined}
                onClick={(event) => followLink(event, item.href, onNavigate)}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className={styles.section}>{children}</div>
    </div>
  );
}

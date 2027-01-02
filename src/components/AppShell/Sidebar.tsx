import type { ReactNode } from 'react';
import { Tooltip } from '@base-ui/react/tooltip';
import { followLink } from '../followLink.js';
import styles from './Sidebar.module.scss';

export interface NavigationItem {
  label: string;
  href: string;
  /** Stands in for the label when the sidebar is collapsed. Best at 17px. */
  icon: ReactNode;
}

export interface NavigationGroup {
  label?: string;
  items: readonly NavigationItem[];
}

interface SidebarProps {
  name: string;
  logo?: ReactNode;
  wordmark?: ReactNode;
  navigation: readonly NavigationGroup[];
  currentHref?: string;
  onNavigate?: (href: string) => void;
}

/** Shows labels, or only icons with the labels as tooltips when space is short. */
export function Sidebar({
  name,
  logo = <span className={styles.square} />,
  wordmark,
  navigation,
  currentHref,
  onNavigate,
}: SidebarProps) {
  return (
    <div className={styles.sidebar}>
      <nav className={styles.content} aria-label="Main">
        <div className={styles.brand}>
          <span
            className={styles.logo}
            data-replaced={wordmark ? '' : undefined}
            aria-hidden="true"
          >
            {logo}
          </span>
          {wordmark && (
            <span className={styles.wordmark} aria-hidden="true">
              {wordmark}
            </span>
          )}
          <span
            className={styles.name}
            data-replaced={wordmark ? '' : undefined}
          >
            {name}
          </span>
        </div>
        {navigation.map((group, index) => (
          <div key={index} className={styles.group}>
            {group.label && (
              <div className={styles.groupLabel} aria-hidden="true">
                {group.label}
              </div>
            )}
            <ul className={styles.items} aria-label={group.label}>
              {group.items.map(({ label, href, icon }) => (
                <li key={href}>
                  <Tooltip.Root>
                    <Tooltip.Trigger
                      delay={0}
                      render={
                        <a
                          className={styles.item}
                          href={href}
                          aria-current={
                            href === currentHref ? 'page' : undefined
                          }
                          onClick={(event) =>
                            followLink(event, href, onNavigate)
                          }
                        />
                      }
                    >
                      <span className={styles.icon} aria-hidden="true">
                        {icon}
                      </span>
                      <span className={styles.label}>{label}</span>
                    </Tooltip.Trigger>
                    <Tooltip.Portal>
                      <Tooltip.Positioner
                        className={styles.tooltip}
                        side="right"
                        // Clear of the sidebar, so that it isn't over the icons.
                        sideOffset={13}
                      >
                        {/* The label in the link already says it. */}
                        <Tooltip.Popup
                          className={styles.tooltipText}
                          aria-hidden="true"
                        >
                          {label}
                        </Tooltip.Popup>
                      </Tooltip.Positioner>
                    </Tooltip.Portal>
                  </Tooltip.Root>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}

import { followLink } from '../followLink.js';
import styles from './Breadcrumb.module.scss';

export interface BreadcrumbItem {
  label: string;
  /** Leave it out for a level that has no page of its own. */
  href?: string;
}

export interface BreadcrumbProps {
  /** The levels from the top down. The last one is the current page. */
  items: readonly BreadcrumbItem[];
  /** Opens a link with the app's router, in place of a page load. */
  onNavigate?: (href: string) => void;
}

export function Breadcrumb({ items, onNavigate }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={styles.breadcrumb}>
        {items.map(({ label, href }, index) => {
          const isCurrent = index === items.length - 1;
          return (
            <li key={index} aria-current={isCurrent ? 'page' : undefined}>
              {href && !isCurrent ? (
                <a
                  href={href}
                  onClick={(event) => followLink(event, href, onNavigate)}
                >
                  {label}
                </a>
              ) : (
                label
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

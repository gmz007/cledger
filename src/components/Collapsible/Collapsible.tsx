import type { ReactNode } from 'react';
import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible';
import styles from './Collapsible.module.scss';

export interface CollapsibleProps {
  /** Names the content. It stays the same whether open or closed. */
  title: ReactNode;
  /** Shows the content at first. */
  defaultOpen?: boolean;
  /** Stays in the page while closed, so forms keep their input. */
  children: ReactNode;
}

export function Collapsible({
  title,
  defaultOpen,
  children,
}: CollapsibleProps) {
  return (
    <BaseCollapsible.Root
      className={styles.collapsible}
      defaultOpen={defaultOpen}
    >
      <BaseCollapsible.Trigger className={styles.trigger}>
        <span className={styles.arrow} aria-hidden="true">
          ▾
        </span>
        <span className={styles.title}>{title}</span>
      </BaseCollapsible.Trigger>
      <BaseCollapsible.Panel keepMounted>
        <div className={styles.content}>{children}</div>
      </BaseCollapsible.Panel>
    </BaseCollapsible.Root>
  );
}

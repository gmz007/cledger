import type { ReactNode } from 'react';
import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import styles from './Tabs.module.scss';

export interface TabItem<Value extends string = string> {
  value: Value;
  label: ReactNode;
  disabled?: boolean;
  /** Stays in the page while another tab shows, so forms keep their input. */
  content: ReactNode;
}

export interface TabsProps<Value extends string = string> {
  /** Names the tabs for screen readers. */
  label: string;
  items: readonly TabItem<Value>[];
  /** The tab shown. Leave it out to let the tabs keep track of it. */
  value?: Value;
  /** The tab shown at first. The first one that isn't disabled by default. */
  defaultValue?: Value;
  onChange?: (value: Value) => void;
}

export function Tabs<Value extends string>({
  label,
  items,
  value,
  defaultValue = items.find((item) => !item.disabled)?.value,
  onChange,
}: TabsProps<Value>) {
  return (
    <BaseTabs.Root
      value={value}
      defaultValue={defaultValue}
      onValueChange={(next: Value) => onChange?.(next)}
    >
      <BaseTabs.List className={styles.list} aria-label={label} activateOnFocus>
        {items.map((item) => (
          <BaseTabs.Tab
            key={item.value}
            className={styles.tab}
            value={item.value}
            disabled={item.disabled}
          >
            {item.label}
          </BaseTabs.Tab>
        ))}
      </BaseTabs.List>
      {items.map((item) => (
        <BaseTabs.Panel
          key={item.value}
          className={styles.panel}
          value={item.value}
          keepMounted
        >
          {item.content}
        </BaseTabs.Panel>
      ))}
    </BaseTabs.Root>
  );
}

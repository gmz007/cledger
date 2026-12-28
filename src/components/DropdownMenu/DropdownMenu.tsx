import type { ReactElement } from 'react';
import { Menu } from '@base-ui/react/menu';
import { classNames } from '../classNames.js';
import styles from './DropdownMenu.module.scss';

export interface DropdownMenuItem {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  /** Marks an action that removes something. */
  destructive?: boolean;
}

export interface DropdownMenuDivider {
  type: 'divider';
}

export interface DropdownMenuProps {
  /** The button that opens the menu: a Button, or a Tooltip around one. */
  trigger: ReactElement;
  items: readonly (DropdownMenuItem | DropdownMenuDivider)[];
  /** Which edge of the trigger the menu lines up with. */
  align?: 'start' | 'end';
}

export function DropdownMenu({
  trigger,
  items,
  align = 'start',
}: DropdownMenuProps) {
  return (
    <Menu.Root>
      <Menu.Trigger render={trigger} />
      <Menu.Portal>
        <Menu.Positioner
          className={styles.positioner}
          align={align}
          sideOffset={4}
        >
          <Menu.Popup className={styles.popup}>
            {items.map((item, index) =>
              'type' in item ? (
                <Menu.Separator key={index} className={styles.divider} />
              ) : (
                <Menu.Item
                  key={index}
                  className={classNames(
                    styles.item,
                    item.destructive && styles.destructive,
                  )}
                  disabled={item.disabled}
                  onClick={item.onClick}
                >
                  {item.label}
                </Menu.Item>
              ),
            )}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

import type { ComponentProps, ReactNode, RefObject } from 'react';
import { Popover } from '@base-ui/react/popover';
import { Button } from '../Button/Button.js';
import styles from './DatePopup.module.scss';

interface DatePopupProps {
  popupRef: RefObject<HTMLDivElement | null>;
  label: string;
  /** What it opens below, when that isn't its trigger. */
  anchor?: ComponentProps<typeof Popover.Positioner>['anchor'];
  /** The day that takes focus when it opens. */
  activeDayRef: RefObject<HTMLButtonElement | null>;
  /** What to do next, read out when it changes. */
  hint?: string;
  /** Shows a button that clears the choice. */
  onClear?: () => void;
  /** The calendar. It starts afresh each time the popup opens. */
  children: ReactNode;
}

export function DatePopup({
  popupRef,
  label,
  anchor,
  activeDayRef,
  hint,
  onClear,
  children,
}: DatePopupProps) {
  return (
    <Popover.Portal>
      <Popover.Positioner
        ref={popupRef}
        className={styles.positioner}
        anchor={anchor}
        align="start"
        sideOffset={4}
      >
        <Popover.Popup
          className={styles.popup}
          aria-label={label}
          initialFocus={activeDayRef}
        >
          {children}
          {(hint || onClear) && (
            <div className={styles.footer}>
              {hint && <span role="status">{hint}</span>}
              {onClear && (
                <Button
                  variant="text"
                  className={styles.clear}
                  onClick={onClear}
                >
                  Clear
                </Button>
              )}
            </div>
          )}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  );
}

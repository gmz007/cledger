import { useRef, type ReactNode } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { classNames } from '../classNames.js';
import styles from './DialogFrame.module.scss';

interface DialogFrameProps {
  kind: 'modal' | 'confirm' | 'drawer';
  title: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
}

const firstField = [
  'input:not([disabled], [type="hidden"], [tabindex="-1"])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  '[role="combobox"]:not([disabled], [tabindex="-1"])',
].join(',');

/**
 * The scrim, header, body and footer shared by Modal, ConfirmDialog and Drawer.
 * Goes inside a Base UI dialog root, which decides when it shows.
 */
export function DialogFrame({
  kind,
  title,
  description,
  footer,
  children,
}: DialogFrameProps) {
  const popup = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);

  return (
    <Dialog.Portal>
      <Dialog.Backdrop
        className={classNames(styles.scrim, styles[kind])}
        // Base UI leaves it out for a dialog opened from another one.
        forceRender
      />
      <Dialog.Viewport className={classNames(styles.viewport, styles[kind])}>
        <Dialog.Popup
          ref={popup}
          className={styles.popup}
          // The first field, not the close button, which comes first in the page.
          initialFocus={() =>
            body.current?.querySelector<HTMLElement>(firstField) ??
            popup.current
          }
        >
          <div className={styles.header}>
            <div className={styles.heading}>
              <Dialog.Title className={styles.title}>{title}</Dialog.Title>
              {description && (
                <Dialog.Description className={styles.description}>
                  {description}
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close className={styles.close} aria-label="Close">
              ✕
            </Dialog.Close>
          </div>
          <div ref={body} className={styles.body}>
            {children}
          </div>
          {footer && <div className={styles.footer}>{footer}</div>}
        </Dialog.Popup>
      </Dialog.Viewport>
    </Dialog.Portal>
  );
}

import { useRef, type ReactNode } from 'react';
import { Dialog } from '@base-ui/react/dialog';
import styles from './Modal.module.scss';

export interface ModalProps {
  open: boolean;
  /** Called on Escape, the close button or a click outside. */
  onClose: () => void;
  title: ReactNode;
  /** One line under the title, such as what the change affects. */
  description?: ReactNode;
  /** Usually a Cancel button followed by the main action. */
  footer?: ReactNode;
  children?: ReactNode;
}

const firstField = [
  'input:not([disabled], [type="hidden"], [tabindex="-1"])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  '[role="combobox"]:not([disabled], [tabindex="-1"])',
].join(',');

export function Modal({
  open,
  onClose,
  title,
  description,
  footer,
  children,
}: ModalProps) {
  const popup = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className={styles.scrim} />
        <Dialog.Viewport className={styles.viewport}>
          <Dialog.Popup
            ref={popup}
            className={styles.modal}
            // The first field, not the close button, which comes first in the page.
            initialFocus={() =>
              body.current?.querySelector<HTMLElement>(firstField) ??
              popup.current
            }
          >
            <header className={styles.header}>
              <div>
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
            </header>
            <div ref={body} className={styles.body}>
              {children}
            </div>
            {footer && <footer className={styles.footer}>{footer}</footer>}
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

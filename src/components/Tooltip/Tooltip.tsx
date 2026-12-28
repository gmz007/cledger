import { forwardRef, useId, type ReactElement } from 'react';
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import styles from './Tooltip.module.scss';

export interface TooltipProps {
  /** A few words. It can't hold links or buttons. */
  content: string;
  /** Where it opens, if there is room. */
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** The control it describes, such as a Button. */
  children: ReactElement;
}

export const Tooltip = forwardRef<HTMLButtonElement, TooltipProps>(
  function Tooltip(
    // As the trigger of a DropdownMenu, it gets props and a ref for its control.
    { content, side = 'top', children, ...controlProps },
    ref,
  ) {
    const id = useId();

    return (
      <BaseTooltip.Root>
        <BaseTooltip.Trigger
          ref={ref}
          render={children}
          delay={300}
          // Base UI shows the text but doesn't tell screen readers about it.
          aria-describedby={id}
          {...controlProps}
        />
        <BaseTooltip.Portal>
          <BaseTooltip.Positioner
            className={styles.positioner}
            side={side}
            sideOffset={4}
          >
            <BaseTooltip.Popup id={id} role="tooltip" className={styles.popup}>
              {content}
            </BaseTooltip.Popup>
          </BaseTooltip.Positioner>
        </BaseTooltip.Portal>
      </BaseTooltip.Root>
    );
  },
);

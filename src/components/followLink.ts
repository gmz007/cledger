import type { MouseEvent } from 'react';

/**
 * Hands a plain click on a link to the app's router. Clicks that open a new
 * tab or window stay with the browser.
 */
export function followLink(
  event: MouseEvent<HTMLAnchorElement>,
  href: string,
  onNavigate: ((href: string) => void) | undefined,
) {
  const opensElsewhere =
    event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
  if (!onNavigate || opensElsewhere) return;
  event.preventDefault();
  onNavigate(href);
}

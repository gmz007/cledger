import type { MouseEvent } from 'react';

/** Gives text that is cut off a tooltip with all of it. For `onMouseEnter`. */
export function showFullText({ currentTarget: text }: MouseEvent<HTMLElement>) {
  const isCutOff = text.scrollWidth > text.clientWidth;
  const fullText =
    text instanceof HTMLInputElement ? text.value : (text.textContent ?? '');
  text.title = isCutOff ? fullText : '';
}

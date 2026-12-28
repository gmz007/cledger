import type { MouseEvent } from 'react';

/** Gives text that is cut off a tooltip with all of it. For `onMouseEnter`. */
export function showFullText({ currentTarget: text }: MouseEvent<HTMLElement>) {
  const isCutOff = text.scrollWidth > text.clientWidth;
  text.title = isCutOff ? (text.textContent ?? '') : '';
}

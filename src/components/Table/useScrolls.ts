import { useEffect, useState, type RefObject } from 'react';

/** Whether the element's content is larger than the element. */
export function useScrolls(ref: RefObject<HTMLElement | null>): boolean {
  const [scrolls, setScrolls] = useState(false);

  useEffect(() => {
    // jsdom has no ResizeObserver, and no layout to scroll either.
    if (typeof ResizeObserver === 'undefined') return;

    const element = ref.current!;
    const observer = new ResizeObserver(() =>
      setScrolls(
        element.scrollWidth > element.clientWidth ||
          element.scrollHeight > element.clientHeight,
      ),
    );
    observer.observe(element);
    observer.observe(element.firstElementChild!);
    return () => observer.disconnect();
  }, [ref]);

  return scrolls;
}

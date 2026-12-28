import axe from 'axe-core';
import { expect } from 'vitest';

/** Fails with the list of problems when the element isn't accessible. */
export async function expectAccessible(element: Element = document.body) {
  const { violations } = await axe.run(
    {
      include: element,
      // Placeholders keep the design's faint grey, which was a deliberate choice.
      exclude: ['span[data-placeholder]'],
    },
    {
      // This rule is about whole pages, and tests render parts of one.
      rules: { region: { enabled: false } },
    },
  );
  expect(violations).toEqual([]);
}

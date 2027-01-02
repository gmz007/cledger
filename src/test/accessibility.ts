import axe from 'axe-core';
import { expect } from 'vitest';

/** Fails with the list of problems when the element isn't accessible. */
export async function expectAccessible(element: Element = document.body) {
  const { violations } = await axe.run(element, {
    rules: {
      // This rule is about whole pages, and tests render parts of one.
      region: { enabled: false },
      // Off by default, as it is new in WCAG 2.2.
      'target-size': { enabled: true },
    },
  });
  expect(violations).toEqual([]);
}

import axe from 'axe-core';
import { expect } from 'vitest';

/** Fails with the list of problems when the element isn't accessible. */
export async function expectAccessible(element: Element = document.body) {
  const { violations } = await axe.run(element, {
    // This rule is about whole pages, and tests render parts of one.
    rules: { region: { enabled: false } },
  });
  expect(violations).toEqual([]);
}

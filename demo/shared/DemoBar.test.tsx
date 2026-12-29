import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { expectAccessible } from '../../src/test/accessibility';
import { demos } from '../demos';
import { DemoBar } from './DemoBar';
import './base.scss';

const pages = import.meta.glob('../*/index.html');

test('lists only demos that have a page', () => {
  const ids = demos.map(({ id }) => id).sort();
  expect(Object.keys(pages).sort()).toEqual(
    ids.map((id) => `../${id}/index.html`),
  );
});

test('lists every demo and marks the current one', async () => {
  const screen = await render(<DemoBar currentId="dashboard" />);

  await screen.getByRole('button', { name: 'Meridian dashboard ▾' }).click();
  for (const name of ['Components', 'Meridian dashboard ✓', 'All demos']) {
    await expect
      .element(screen.getByRole('menuitem', { name, exact: true }))
      .toBeVisible();
  }
  await expectAccessible(document.body);
});

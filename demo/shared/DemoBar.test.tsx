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

test('makes the demos compact and remembers it', async () => {
  const screen = await render(<DemoBar currentId="dashboard" />);
  const { dataset } = document.documentElement;

  await screen.getByRole('button', { name: 'Density: Default ▾' }).click();
  await screen.getByRole('menuitem', { name: 'Compact' }).click();
  expect(dataset.clDensity).toBe('compact');
  await screen.unmount();

  const reopened = await render(<DemoBar currentId="components" />);
  await reopened.getByRole('button', { name: 'Density: Compact ▾' }).click();
  await reopened.getByRole('menuitem', { name: 'Default' }).click();
  expect(dataset.clDensity).toBe('default');
});

test('links to the start page and lists only the demos in the menu', async () => {
  const screen = await render(<DemoBar currentId="dashboard" />);

  await expect
    .element(screen.getByRole('link', { name: 'cledger, all demos' }))
    .toHaveAttribute('href', '../');

  await screen.getByRole('button', { name: 'Meridian dashboard ▾' }).click();
  await expect.element(screen.getByRole('menu')).toBeVisible();
  const items = screen.getByRole('menuitem').elements();
  expect(items.map((item) => item.textContent)).toEqual([
    'Components',
    'Meridian dashboard\u2002✓',
  ]);
  await expectAccessible(document.body);
});

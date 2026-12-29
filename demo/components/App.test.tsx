import { afterEach, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { App } from './App';
import '../shared/base.scss';
import '../shared/demo-bar.scss';
import './site.scss';

afterEach(() => {
  window.location.hash = '';
});

test('scrolls the sidebar and the page independently', async () => {
  await page.viewport(1280, 500);
  window.location.hash = '#/components/button';
  const screen = await render(<App />);
  const sidebar = screen.getByRole('banner').element();
  // Until the fonts load, the height of the sidebar can still change.
  await document.fonts.ready;

  window.scrollTo(0, 200);
  expect(sidebar.getBoundingClientRect().top).toBe(40);

  sidebar.scrollTop = sidebar.scrollHeight;
  const { scrollTop } = sidebar;
  expect(scrollTop).toBeGreaterThan(0);
  expect(window.scrollY).toBe(200);

  // Opening a page starts it at its top, and leaves the sidebar where it was.
  // The last link is in full view, so clicking it doesn't scroll the sidebar.
  await screen.getByRole('link', { name: 'Breadcrumb', exact: true }).click();
  await expect
    .element(screen.getByRole('heading', { level: 1, name: 'Breadcrumb' }))
    .toBeVisible();
  expect(window.scrollY).toBe(0);
  expect(sidebar.scrollTop).toBe(scrollTop);
});

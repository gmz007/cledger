import { afterEach, beforeEach, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { ToastProvider } from 'cledger';
import { expectAccessible as checkAccessible } from '../../src/test/accessibility';
import { setConnection } from '../shared/loadAndChange';
import { Dashboard } from './Dashboard';
import { resetDatabase } from './data/database';

/** Starts every test of a file with the first records and no delays. */
export function startFresh() {
  beforeEach(() => {
    setConnection('instant');
    resetDatabase();
  });

  afterEach(() => {
    window.location.hash = '';
  });
}

export function renderDashboard(path: string) {
  window.location.hash = `#/${path}`;
  return render(
    <ToastProvider>
      <Dashboard />
    </ToastProvider>,
  );
}

/**
 * Tries again for a while, as a table only lets the keyboard scroll it once it
 * has measured itself, just after it is first shown.
 */
export const expectAccessible = (element: Element) =>
  vi.waitFor(() => checkAccessible(element), { timeout: 5000 });

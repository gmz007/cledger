import { afterEach } from 'vitest';
import { commands } from 'vitest/browser';

declare module 'vitest/browser' {
  interface BrowserCommands {
    /** Defined in vite.config.ts. */
    emulateMedia: (media: 'print' | null) => Promise<void>;
  }
}

/** Shows the page as it is printed, until the end of the test. */
export const showAsPrinted = () => commands.emulateMedia('print');

afterEach(() => commands.emulateMedia(null));

import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';
import type { BrowserCommand } from 'vitest/node';

/** Shows the page as it is printed, or as it is on the screen again. */
const emulateMedia: BrowserCommand<[media: 'print' | null]> = (
  { page },
  media,
) => page.emulateMedia({ media });

// Builds the library. The components site has its own config in demo/.
export default defineConfig({
  plugins: [react()],
  // Keeps the font URLs inside styles.css relative to that file.
  base: './',
  build: {
    // The fonts sit beside styles.css, not in an assets folder.
    assetsDir: '',
    lib: {
      entry: 'src/entry.ts',
      formats: ['es'],
      fileName: 'index',
      cssFileName: 'styles',
    },
    rolldownOptions: {
      // Everything a consuming app installs for itself stays out of the bundle.
      external: [/^react($|\/)/, /^react-dom($|\/)/, /^@base-ui\/react($|\/)/],
      // Lets server-rendering frameworks such as Next.js use the components.
      output: { banner: "'use client';" },
    },
  },
  // Finds every dependency before the tests start. Finding one midway reloads
  // the page and fails the test that is running.
  optimizeDeps: { entries: ['{src,demo}/**/*.{ts,tsx}'] },
  test: {
    // Tests import from "cledger", as an app would, but run the source.
    alias: { cledger: fileURLToPath(new URL('src/entry.ts', import.meta.url)) },
    include: ['{src,demo}/**/*.test.tsx'],
    setupFiles: 'src/test/setup.ts',
    browser: {
      enabled: true,
      commands: { emulateMedia },
      headless: true,
      // Colours change at once, so no test looks at one halfway.
      provider: playwright({ contextOptions: { reducedMotion: 'reduce' } }),
      instances: [
        { browser: 'chromium' },
        // Firefox pages open at the same time take the focus from each other.
        { browser: 'firefox', maxWorkers: 1 },
        { browser: 'webkit' },
      ],
      screenshotFailures: false,
    },
  },
});

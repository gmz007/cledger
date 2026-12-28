import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const path = (relative: string) =>
  fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  root: path('.'),
  // Relative URLs let the built site be served from any folder.
  base: './',
  plugins: [react()],
  resolve: {
    // Examples import from "cledger", exactly as an app would, but run the source.
    alias: { cledger: path('../src/entry.ts') },
  },
  build: { outDir: path('../demo-dist'), emptyOutDir: true },
});

import { beforeEach } from 'vitest';

// Each test runs in a frame. Firefox sends Tab to the page around it until the
// frame has focus.
beforeEach(() => window.focus());

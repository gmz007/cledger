import { useState } from 'react';
import { Button } from 'cledger';

export function CodeBlock({ code }: { code: string }) {
  const [label, setLabel] = useState('Copy');

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setLabel('Copied');
    } catch {
      // Browsers block the clipboard on pages served without https.
      setLabel('Copy blocked');
    }
    setTimeout(() => setLabel('Copy'), 2000);
  }

  return (
    <div className="code">
      {/* Focusable so that long lines can be scrolled with the keyboard. */}
      <pre tabIndex={0} role="group" aria-label="Code">
        <code>{code}</code>
      </pre>
      <div className="code-copy" aria-live="polite">
        <Button variant="text" onClick={copy}>
          {label}
        </Button>
      </div>
    </div>
  );
}

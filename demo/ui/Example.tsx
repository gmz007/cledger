import { useId, useState, type ReactNode } from 'react';
import { Button } from 'cledger';
import { CodeBlock } from './CodeBlock';

interface ExampleProps {
  title: string;
  description: string;
  /** The source of the example, imported with `?raw` so it can't drift. */
  code: string;
  /** Side by side, stacked like a form, or as wide as the page. */
  layout?: 'row' | 'stack' | 'full';
  children: ReactNode;
}

export function Example({
  title,
  description,
  code,
  layout = 'row',
  children,
}: ExampleProps) {
  const [open, setOpen] = useState(false);
  const codeId = useId();

  return (
    <section className={`example example-${layout}`}>
      <div className="example-preview">{children}</div>
      <div className="example-info">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        <Button
          variant="text"
          aria-expanded={open}
          aria-controls={codeId}
          aria-label={`${open ? 'Hide' : 'Show'} code for ${title}`}
          onClick={() => setOpen(!open)}
        >
          {open ? 'Hide code' : 'Show code'}
        </Button>
      </div>
      <div id={codeId} hidden={!open}>
        <CodeBlock code={code.trim()} />
      </div>
    </section>
  );
}

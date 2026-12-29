import type { ReactNode } from 'react';
import { Collapsible } from 'cledger';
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
  return (
    <section className={`example example-${layout}`}>
      <div className="example-preview">{children}</div>
      <div className="example-info">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      <Collapsible
        title={
          <>
            Code<span className="visually-hidden"> for {title}</span>
          </>
        }
      >
        <CodeBlock code={code.trim()} />
      </Collapsible>
    </section>
  );
}

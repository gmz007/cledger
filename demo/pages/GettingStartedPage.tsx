import { CodeBlock } from '../ui/CodeBlock';

const install =
  'npm install --allow-git=root git+https://github.com/gmz007/cledger.git#v0.4.0';

const usage = `import { Button } from 'cledger';
import 'cledger/styles.css';

export function SaveBar() {
  return <Button variant="primary">Save changes</Button>;
}`;

export function GettingStartedPage() {
  return (
    <>
      <h1>Getting started</h1>
      <p className="lead">
        Install the package, import one stylesheet and use the components.
      </p>
      <section>
        <h2>Install</h2>
        <p>
          The package isn’t on npm yet, so install it from the repository. You
          need access to it on GitHub. npm 12 and later need the --allow-git
          flag for this.
        </p>
        <CodeBlock code={install} />
      </section>
      <section>
        <h2>Use</h2>
        <p>
          Import the stylesheet once, where your app starts. It includes the
          fonts.
        </p>
        <CodeBlock code={usage} />
      </section>
      <section>
        <h2>Requirements</h2>
        <p>
          React 18 or 19, and a bundler that handles CSS files, such as Vite or
          Next.js.
        </p>
      </section>
    </>
  );
}

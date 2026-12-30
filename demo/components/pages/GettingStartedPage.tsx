import { CodeBlock } from '../ui/CodeBlock';

const install =
  'npm install --allow-git=root git+https://github.com/gmz007/cledger.git#v0.8.0';

const usage = `import { Button } from 'cledger';
import 'cledger/styles.css';

export function SaveBar() {
  return <Button variant="primary">Save changes</Button>;
}`;

const density = `<html data-cl-density="compact">`;

const layout = `.my-panels {
  gap: var(--cl-space-20);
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
        <h2>Density</h2>
        <p>
          To fit more on the screen, make the whole app compact with an
          attribute on the html element. It lowers controls and rows, tightens
          the space between things, and makes the text in controls half a pixel
          smaller. It can change while the app is open, so you can offer it as a
          preference.
        </p>
        <CodeBlock code={density} />
        <p>
          For your own layout to follow, use the library’s spaces. The number is
          the size in pixels at the default density: 6, 8, 10, 12, 14, 16, 18,
          20, 24 or 40.
        </p>
        <CodeBlock code={layout} />
        <p>Try it with the Density menu at the top of this page.</p>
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

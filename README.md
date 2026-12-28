# cledger

React components with the Ledger look built in. Written in TypeScript and SCSS.

## Use it

Import the stylesheet once, then use the components.

```tsx
import { Button } from 'cledger';
import 'cledger/styles.css';

export function SaveBar() {
  return <Button variant="primary">Save changes</Button>;
}
```

It works with React 18 and 19, in any app whose bundler handles CSS files, such as Vite or Next.js.

## Work on it

| Command              | What it does                                 |
| -------------------- | -------------------------------------------- |
| `npm install`        | Installs everything and builds the library   |
| `npm run dev`        | Runs the components site                     |
| `npm test`           | Runs the tests in Chromium                   |
| `npm run lint`       | Checks code and formatting                   |
| `npm run typecheck`  | Checks types                                 |
| `npm run build`      | Builds the library into `dist/`              |
| `npm run build:demo` | Builds the components site into `demo-dist/` |

If the tests can't find a browser, run `npx playwright install chromium` once.

- `src/` is the library. Each component has its own folder with its styles and tests.
- `src/styles/_tokens.scss` holds every shared colour, font and size.
- `demo/` is the components site. It isn't part of the installed package.

To add a component page, copy a folder in `demo/pages/` and register it in `demo/catalog.ts`.

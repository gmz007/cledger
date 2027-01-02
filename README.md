# cledger

A React component library for dense, data-heavy interfaces such as admin dashboards and internal tools. The design is built in, so there is no theme to set up.

> cledger is in early development. Component APIs may change between minor versions until 1.0.

> [!NOTE]
> cledger is vibe coded: the code is written by AI and directed by a human.

## Features

- Compact controls, and tables with sorting, row selection and pagination
- A compact density for the whole app, for fitting more on the screen
- Keyboard navigation, focus management and screen reader support
- One stylesheet to import, with fonts included
- TypeScript type definitions

Available components: App shell, Badge, Banner, Breadcrumb, Button, Checkbox, Collapsible, Combobox, Confirm dialog, Date picker, Date range picker, Description list, Drawer, Dropdown menu, Empty state, Error state, Field, Field rows, File upload, Input, Modal, Page header, Pagination, Panel, Progress bar, Radio group, Save bar, Select, Skeleton, Stat tiles, Steps, Sub-nav, Switch, Table, Tabs, Textarea, Timeline, Toast and Tooltip.

## Getting started

cledger requires React 18 or 19 and a bundler that supports CSS imports, such as Vite or Next.js. It is not on npm yet, so install it from GitHub:

```sh
npm install --allow-git=root git+https://github.com/gmz007/cledger.git#v0.23.4
```

Newer versions are listed under [Releases](https://github.com/gmz007/cledger/releases). npm 12 and later need the `--allow-git` flag to install from GitHub.

Import the stylesheet once, then use the components:

```tsx
import { Button } from 'cledger';
import 'cledger/styles.css';

export function SaveButton() {
  return <Button variant="primary">Save changes</Button>;
}
```

To fit more on the screen, add `data-cl-density="compact"` to the `<html>` element. It makes the whole app compact.

## Architecture

- **Components** (`src/components`) are React components styled with SCSS modules. Dialogs, menus, selects and other complex ones use [Base UI](https://base-ui.com). Buttons, checkboxes and others that the browser already handles well are plain HTML elements.
- **Design tokens** (`src/styles`) define the shared colors, typography, spacing and shadows as CSS variables.
- **Demos** (`demo`) are separate apps built with the library, and not part of the package:
  - **Components** shows each component with live examples and its options.
  - **Meridian dashboard** is an admin app for a fictional company, with its own customers, invoices and support tickets, and with loading, saving and error states.

## Development

```sh
npm install
npm run dev
```

This starts the demos. Pick one on the start page, and switch between them with the menu at the top. See [CONTRIBUTING.md](CONTRIBUTING.md) for tests, checks and commit conventions.

## Built on the shoulders of giants

cledger's interactive components are built on [Base UI](https://base-ui.com), which handles much of their keyboard, focus and screen reader behavior.

## License

cledger is available under the [MIT License](LICENSE). The bundled fonts, Libre Franklin and IBM Plex Mono, are under the [SIL Open Font License](src/styles/fonts).

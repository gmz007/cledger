# cledger

A React component library for dense, data-heavy interfaces such as admin dashboards and internal tools. It ships one consistent design, so components look right without theming or setup.

> cledger is in early development. Component APIs may change between minor versions until 1.0.

> [!NOTE]
> cledger is vibe coded: the code is written by AI and directed by a human.

## Features

- **Ready to use.** Import one stylesheet, with fonts included, and start building.
- **Accessible.** Components support keyboard navigation, focus management and screen readers.
- **Typed.** Written in TypeScript, with type definitions included.
- **Built for data.** Compact controls, and tables with sorting, row selection and pagination.

Available components: App shell, Badge, Banner, Breadcrumb, Button, Checkbox, Collapsible, Combobox, Confirm dialog, Date picker, Description list, Drawer, Dropdown menu, Empty state, Error state, Field, File upload, Input, Modal, Pagination, Panel, Progress bar, Radio group, Save bar, Select, Skeleton, Stat tiles, Sub-nav, Switch, Table, Tabs, Textarea, Toast and Tooltip.

## Getting started

cledger requires React 18 or 19 and a bundler that supports CSS imports, such as Vite or Next.js. It is not on npm yet, so install it from GitHub:

```sh
npm install --allow-git=root git+https://github.com/gmz007/cledger.git#v0.18.1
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

## Architecture

- **Components** (`src/components`) are React components styled with SCSS modules. They use [Base UI](https://base-ui.com) for complex behavior, such as that of dialogs, menus and selects, and plain HTML elements where the browser already does the job, as for buttons and checkboxes.
- **Design tokens** (`src/styles`) define the shared colors, typography and shadows as CSS variables.
- **Demos** (`demo`) are separate apps built with the library, and not part of the package:
  - **Components** shows each component with live examples and its options.
  - **Meridian dashboard** is an admin app for a fictional company, with its own customers, invoices and support tickets.

## Development

```sh
npm install
npm run dev
```

This starts the demos, with a page to pick one from. A menu at the top of each demo switches to another. See [CONTRIBUTING.md](CONTRIBUTING.md) for tests, checks and commit conventions.

## Built on the shoulders of giants

cledger's interactive components are built on [Base UI](https://base-ui.com), which handles much of their keyboard, focus and screen reader behavior.

## License

cledger is available under the [MIT License](LICENSE). The bundled fonts, Libre Franklin and IBM Plex Mono, are under the [SIL Open Font License](src/styles/fonts).

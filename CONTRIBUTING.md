# Contributing

## Commands

| Command                 | What it does                                               |
| ----------------------- | ---------------------------------------------------------- |
| `npm run dev`           | Runs the demos                                             |
| `npm test`              | Runs the tests in Chromium                                 |
| `npm run test:firefox`  | Runs the tests in Firefox                                  |
| `npm run test:webkit`   | Runs the tests in WebKit                                   |
| `npm run lint`          | Checks code and formatting                                 |
| `npm run format`        | Fixes formatting                                           |
| `npm run typecheck`     | Checks types                                               |
| `npm run check:package` | Checks the types of the built package, as an app sees them |
| `npm run build`         | Builds the library into `dist/`                            |
| `npm run build:demo`    | Builds the demos to `demo-dist/`                           |

The tests need a browser. Run `npx playwright install chromium` once to install it. To test in Firefox or in WebKit, the engine of Safari, install `firefox` or `webkit` the same way.

## Design

[Design philosophy](docs/DESIGN_PHILOSOPHY.md) says what the library is for and which way to lean when a choice isn't obvious. [Design spec](docs/DESIGN_SPEC.md) has the exact values and rules. Read both before you change how something looks or behaves. If a change needs a rule that isn't there, add it to the spec in the same pull request.

## Adding a component

1. Create a folder in `src/components/` for the component, its styles and its tests.
2. Export the component and its types from `src/index.ts`.
3. Add a page in `demo/components/pages/` and register it in `demo/components/catalog.ts`.

## Adding a demo

1. Create a folder in `demo/` with an `index.html` and a `main.tsx`, as in `demo/dashboard/`.
2. Add it to `demo/demos.ts`, which the start page, the menu and the build read.

The bar with the menu stays above every demo. A layout as tall as the window has to leave out its height, `--demo-bar-height`. AppShell already does.

A demo has three layers, as in `demo/dashboard/`:

1. `data.ts` keeps the records in memory. The type of a record is next to its sample records, as in `accounts.ts` and `sampleAccounts.ts`.
2. `api/` has async functions that read and change the records, and say what they take and return. Each starts with `simulateLoad` or `simulateSave` from `demo/shared/connection.ts`, which take a moment and can be made to fail.
3. The components only use the functions of the API, through two hooks in `demo/shared`. `useLoad` loads what is on the screen, and `useChange` saves a change and then loads the screen again.

A long list loads one page at a time, as in `demo/dashboard/shared/useList.tsx`. The API filters and sorts all records, and returns the rows of the page with the total.

## Merging a pull request

Each push runs the tests in Chromium only. When a pull request is ready, add the `ready-to-merge` label to run them in Firefox and WebKit too, and merge once every check passes. While the label is on, each push runs all three browsers.

## Commits and releases

Commit messages and pull request titles follow [Conventional Commits](https://www.conventionalcommits.org). When a change reaches `main`, [semantic-release](https://semantic-release.gitbook.io) uses them to choose the version and publish a GitHub release:

- `fix:` raises the patch version.
- `feat:` raises the minor version.
- A breaking change, such as `feat!:`, also raises the minor version until 1.0.
- Other types, such as `docs:` and `test:`, don't create a release.

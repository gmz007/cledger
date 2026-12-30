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

## Adding a component

1. Create a folder in `src/components/` for the component, its styles and its tests.
2. Export the component and its types from `src/index.ts`.
3. Add a page in `demo/components/pages/` and register it in `demo/components/catalog.ts`.

## Adding a demo

1. Create a folder in `demo/` with an `index.html` and a `main.tsx`, as in `demo/dashboard/`.
2. Add it to `demo/demos.ts`, which the start page, the menu and the build read.

The bar with the menu stays above every demo. A layout as tall as the window has to leave out its height, `--demo-bar-height`. AppShell already does.

A demo loads and saves its records through an API, as an app would. `demo/shared/mockServer.ts` answers the requests inside the page, after a short delay. Each demo has its own endpoints and records, as in `demo/dashboard/server/`, and its screens only use the functions in its `api/` folder.

## Merging a pull request

Each push runs the tests in Chromium only. When a pull request is ready, add the `ready-to-merge` label to run them in Firefox and WebKit too, and merge once every check passes. While the label is on, each push runs all three browsers.

## Commits and releases

Commit messages and pull request titles follow [Conventional Commits](https://www.conventionalcommits.org). When a change reaches `main`, [semantic-release](https://semantic-release.gitbook.io) uses them to choose the version and publish a GitHub release:

- `fix:` raises the patch version.
- `feat:` raises the minor version.
- A breaking change, such as `feat!:`, also raises the minor version until 1.0.
- Other types, such as `docs:` and `test:`, don't create a release.

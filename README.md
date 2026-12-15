# Math Toolbox

Free, offline math tools for 6th grade. Math Toolbox is the digital companion to AA8 Corporation's _Critical Thinking for Upper Elementary_ workbook. A student can use the tools in a browser, on a phone or a Chromebook, without buying physical manipulatives. After the first visit, the tools keep working with no internet.

## Who it is for

- 6th graders working through the AA8 workbook
- Instructors and parents looking at the same tools with a student
- Contributors who want to build free math tools for the Kerr-Tar region, and for anyone else who needs them

## Live demo

<https://aa8corp.github.io/math-toolbox/>

The site is published by GitHub Pages from the `main` branch. The repository is already set to build Pages with GitHub Actions. No deploy has succeeded yet, so that URL shows GitHub's "Site not found" page until the first green deploy. If a later deploy fails with "Ensure GitHub Pages has been enabled", open Settings, Pages, and set Source to GitHub Actions, then re-run the workflow.

## Tools

| Tool                                                                                  | What a student can do                                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Two-Color Counter Mat](https://aa8corp.github.io/math-toolbox/#/tools/counters)      | Drag yellow positive chips and red negative chips on a 3D mat. One yellow and one red make zero. Show 2 − 3 walks through the subtraction. Simple view uses the same words.                                                           |
| [Interactive Number Line](https://aa8corp.github.io/math-toolbox/#/tools/number-line) | Drag a hopper along a 3D line from −10 to 10. Right adds, left subtracts, and each jump leaves an arc. The equation builds as you go. Simple view keeps the original line.                                                            |
| [Fraction Bar Lab](https://aa8corp.github.io/math-toolbox/#/tools/fraction-bars)      | Pick up fraction blocks on a 3D table. Split a whole into equal parts, snap pieces together, and stack one row on another. Equal amounts line up and glow. Simple view keeps the original two bars for a keyboard or a screen reader. |

Later versions add the rest of the workbook set: snap cubes, algebra tiles, a coordinate plane, a ratio table, a geoboard, a net folder, dice and a spinner, and a ruler and protractor. Their ids are already reserved in `src/types/index.ts` so a printed QR code can keep the same link.

## Run it locally

You need Node.js 22 or newer.

```bash
git clone https://github.com/AA8Corp/math-toolbox.git
cd math-toolbox
npm install
npx playwright install chromium   # one time, for end-to-end tests
npm run dev                       # http://localhost:5173
```

`npm run verify` runs the typecheck, lint, format check, unit tests, and production build. `npm run e2e` runs Playwright.

| Script                 | What it does                                          |
| ---------------------- | ----------------------------------------------------- |
| `npm run dev`          | Vite dev server with hot reload on port 5173.         |
| `npm run build`        | Typecheck and production build to `dist/`.            |
| `npm run preview`      | Serve the production build locally.                   |
| `npm run typecheck`    | `tsc -b --noEmit` across the TypeScript projects.     |
| `npm run lint`         | ESLint.                                               |
| `npm run format`       | Prettier, write mode.                                 |
| `npm run format:check` | Prettier, check mode (used in CI).                    |
| `npm run test`         | Vitest, one shot.                                     |
| `npm run test:watch`   | Vitest, watch mode.                                   |
| `npm run e2e`          | Playwright. It starts the dev server.                 |
| `npm run verify`       | Typecheck, lint, format check, unit tests, and build. |

GitHub Actions sets `VITE_BASE=/math-toolbox/` so asset URLs match the Pages subpath. Local dev leaves that unset and serves from `/`.

## How to contribute

Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup, the tool id rules, and the accessibility bar. The community standard is the [Contributor Covenant](CODE_OF_CONDUCT.md).

Issues use templates for bugs, features, and new tool ideas. Pull requests use the checklist in `.github/PULL_REQUEST_TEMPLATE.md`.

## About AA8

AA8 Corporation is a 501(c)(3) STEM education nonprofit in Oxford, North Carolina. It serves youth in the Kerr-Tar and Granville County region. Math Toolbox is an MIT-licensed project from AA8, so a student can work the workbook sessions without buying a physical manipulative.

## Project layout

```
math-toolbox/
├─ e2e/                     # Playwright specs
├─ public/                  # Static assets, including the favicon
├─ src/
│  ├─ main.tsx              # React entry (hash router)
│  ├─ App.tsx               # App shell and routes
│  ├─ pages/                # Home, tool page, not found
│  ├─ tools/                # One folder per tool
│  ├─ stage/                # Shared 3D table: touch, lights, sound
│  ├─ common/               # Shared math helpers and colors
│  ├─ session/
│  │  ├─ sessions.json      # Workbook manifest (empty until content lands)
│  │  └─ printed-ids.json   # Frozen-id lockfile
│  ├─ schema/               # Zod schema for the manifest
│  └─ types/                # TOOL_IDS and the ToolModule contract
├─ index.html
└─ vite.config.ts
```

The Phase 0 README pointed at `Math_Toolbox_Architecture.md` in a parent folder. That file is not in this repository. The frozen tool ids in `src/types/index.ts` are the contract this repo enforces.

## Tool id stability

Once a workbook edition ships with QR codes that point at a tool id, that id is frozen. The eleven ids are listed in `src/types/index.ts` as `TOOL_IDS`. A Vitest test checks the list. `src/session/printed-ids.json` is the lockfile for ids that have already been printed. It stays empty until the first printed edition. Add new ids at the end. Do not rename or remove one.

## Tech stack

React 19, TypeScript 5.9, Vite 7, Tailwind CSS 4, React Router 7, Zod, vite-plugin-pwa, Vitest, Playwright, ESLint, and Prettier. The 3D tools share a stage built with Three.js, react-three-fiber, and drei. That code loads only when a 3D view opens. Colors, labels, and sounds are drawn in the browser, so the app still works offline.

Palette: Violet Graph Paper. Violet `#7C3AED`, cyan `#06B6D4`, lime `#84CC16`, zinc neutrals. The counters and fraction bars use their own yellow, red, violet, and cyan so the math objects stay distinct, and those pairs are contrast-tested.

The app is a progressive web app. The service worker is registered in production builds, not during `npm run dev`.

## Security

`npm audit --omit=dev` is clean for version 0.1.0. `react-router`, `react-router-dom`, `zod`, and `vite` were updated to patched releases in the same major version.

The dev and build toolchain still reports advisories. One of them is `serialize-javascript`, reached through `vite-plugin-pwa` and workbox. That package serializes this project's own build output. It does not ship in the browser bundle, and it does not see student input. `npm audit fix --force` would downgrade `vite-plugin-pwa` to a release that does not work with Vite 7. Leave it, and run `npm audit` again at each release. If the `serialize-javascript` advisory disappears on its own, open an issue so the note can be removed.

## License

MIT. See [LICENSE](LICENSE). Copyright (c) 2026 AA8 Corporation.

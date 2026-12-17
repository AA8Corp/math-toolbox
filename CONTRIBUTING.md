# Contributing to Math Toolbox

Thanks for helping. Math Toolbox is the free, offline companion to AA8 Corporation's 6th-grade workbook. Students use it on phones and Chromebooks, often with a spotty connection, so changes should stay simple, keyboard-friendly, and usable without a network.

## Code of conduct

This project uses the [Contributor Covenant](CODE_OF_CONDUCT.md). By participating, you agree to it.

## Setup

You need Node.js 22 or newer and npm.

```bash
git clone https://github.com/AA8Corp/math-toolbox.git
cd math-toolbox
npm install
npx playwright install chromium
npm run dev
```

The dev server runs at <http://localhost:5173>. Routes use a hash (`/#/tools/counters`) so the same build works on GitHub Pages without a server rewrite.

## Checks

Run this before you open a pull request:

```bash
npm run verify
npm run e2e
```

`npm run verify` is typecheck, lint, Prettier, unit tests, and a production build. CI runs those steps plus Playwright.

| Script              | What it does                               |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Vite dev server on port 5173.              |
| `npm run test`      | Vitest, one shot.                          |
| `npm run e2e`       | Playwright against the dev server.         |
| `npm run lint`      | ESLint.                                    |
| `npm run format`    | Prettier, write mode.                      |
| `npm run typecheck` | `tsc -b --noEmit`.                         |
| `npm run build`     | Typecheck and production build to `dist/`. |

CI sets `VITE_BASE=/math-toolbox/` for the Pages build. Leave it unset locally so `npm run dev` stays at `/`.

## Project map

```
src/
  pages/          Home, tool shell, not-found
  tools/          One folder per tool (pure reducer + component + tests)
  stage/          Shared 3D table: touch gestures, lights, sound, canvas
  common/         Shared math helpers and colors
  schema/         Zod schema for the workbook manifest
  session/        sessions.json and the printed-id lockfile
  types/          Frozen tool ids and the ToolModule contract
e2e/              Playwright specs
```

Each tool exports a pure reducer and a `describe` function. The screen reader text comes from that function, so unit tests can lock it without rendering. `src/tools/catalog.ts` registers the tool with the router.

## Adding a tool

1. Pick an id that already exists in `TOOL_IDS` (`src/types/index.ts`), or add a new id at the end. Do not rename or remove an id. Printed workbooks will use these ids in QR codes, and a rename breaks every book that already shipped.
2. Create `src/tools/<id>/` with a pure reducer, a component, and tests for both.
3. Register it in `src/tools/catalog.ts` and add a route in `src/App.tsx`.
4. Add a short Playwright check that a keyboard user can operate the main control.
5. Mention the tool in `README.md` and `CHANGELOG.md`.

The reducer must not mutate its state. The component must work offline: no fetches, no CDN fonts, no remote images.

## Accessibility

- Every control is a real button or link, with a visible text label.
- Keyboard users can reach and operate the tool without a pointer. Do not trap focus.
- Do not use color as the only way to tell two states apart. Say "less than", "equal to", or "greater than" in text.
- Text on a colored control needs a contrast ratio of at least 4.5:1. Large fills against the page need at least 3:1. `src/common/toolColors.test.ts` checks the math-object colors.
- Touch targets should be at least 44px on the primary actions. A phone at 390px wide should not scroll sideways except inside the number line, which scrolls on purpose.
- Honor `prefers-reduced-motion`. The global stylesheet already shortens animations.

## Pull requests

- Describe what a student can do that they could not do before.
- Include a test for the behavior you changed.
- Add screenshots if the UI changed.
- Do not commit `node_modules`, `dist`, or Playwright reports.

## Reporting issues

Use the templates for a bug, a feature, or a new tool idea. Please do not include a student's full name, school id, or other private information.

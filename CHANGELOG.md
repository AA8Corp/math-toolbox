# Changelog

All notable changes to Math Toolbox are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- Counter chips show a big + or −. The count is written in plain words, with a smaller equation such as 5 + (−3) = 2. Show 2 − 3 is a Next-button story that ends at 2 − 3 = −1.
- Number line labels are larger, and the camera looks down on the board so −10 through 10 stay in view.

### Added

- Two-Color Counter Mat opens on a 3D mat. Students drag yellow +1 chips and red −1 chips, flip them, and stack them. A yellow and a red that touch snap into a zero pair marked with a 0, and those pairs can be cleared. Adding zero pairs is how you subtract. Simple view keeps the original mat.
- Interactive Number Line opens on a 3D line from −10 to 10. A hopper hops along it. Drag left to subtract or right to add, and each jump leaves an arc while the equation builds. Simple view keeps the original line.
- The 3D tools share one stage for touch, lighting, and sound. Fraction blocks use the same warmer light, so they read as chunky toys.

- Fraction Bar Lab opens on a 3D table. Students drag chunky fraction blocks, split a whole into equal parts, snap pieces together, and stack one row on another. Equal stacks line up and glow. Unequal stacks show the gap as a fraction, in words a 6th grader can read.
- The original two-bar Fraction Bar Lab stays available as Simple view, for a keyboard or a screen reader. The 3D view also announces comparisons, such as "2/4 equals 1/2".
- The 3D code loads only when the lab opens, so the rest of the app stays small. Sounds can be muted. Landing animation stays still when the device asks for reduced motion.

## [0.1.0] - 2026-12-13

### Added

- Two-Color Counter Mat (`counters`): yellow +1 counters, red −1 counters, zero pairs, and a live value.
- Interactive Number Line (`numberline`): a line from −10 to 10, a jump size, and a running equation.
- Fraction Bar Lab (`fractionBars`): two equal-length bars, shading, simplified fractions, and a comparison in words.
- A home page that says who the app is for and links to the tools.
- Contributor Covenant code of conduct, contributing guide, changelog, and GitHub issue and pull request templates.
- End-to-end checks for each tool, including a phone-width layout check.

### Fixed

- GitHub Actions now use runtimes that support Node.js 24. The previous workflow pinned actions that run on Node.js 20. GitHub removed Node.js 20 from hosted runners on September 16, 2026, so a new run of the old workflow would fail before the tests started.
- The PWA manifest no longer forces `start_url` and `scope` to `/`. They follow the Vite base path, so an install from GitHub Pages (`/math-toolbox/`) can cache the app.
- Playwright is updated to 1.66 so end-to-end tests can install Chromium on GitHub's Ubuntu 26.04 runners. Playwright 1.59 refused to install on that image.

### Changed

- App version is 0.1.0. Node.js 22 is the documented runtime.
- `react-router`, `react-router-dom`, `zod`, and `vite` are updated to patched releases in the same major version. `npm audit --omit=dev` is clean.

## [0.0.0] - 2026-04-05

### Added

- Phase 0 scaffold: Vite, React, TypeScript, Tailwind, Vitest, Playwright, ESLint, Prettier, the session schema, frozen tool ids, and a placeholder home page.

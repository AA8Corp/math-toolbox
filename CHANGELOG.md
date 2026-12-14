# Changelog

All notable changes to Math Toolbox are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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

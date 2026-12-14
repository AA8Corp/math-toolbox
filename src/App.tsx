import { Link, Outlet, Route, Routes } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { NotFound } from './pages/NotFound'
import { ToolPage } from './pages/ToolPage'
import {
  countersEntry,
  fractionBarsEntry,
  numberLineEntry,
} from './tools/catalog'

function AppShell() {
  return (
    <div className="bg-surface text-ink flex min-h-screen flex-col">
      <a
        href="#main"
        className="focus:bg-brand-ink sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <header className="border-b border-zinc-200">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <Link
            to="/"
            className="text-brand-ink text-lg font-semibold underline"
          >
            Math Toolbox
          </Link>
          <p className="text-ink-muted text-sm">Works offline</p>
        </div>
      </header>
      <main id="main" className="min-w-0 flex-1">
        <Outlet />
      </main>
      <footer className="text-ink-muted border-t border-zinc-200 px-4 py-6 text-sm">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-2">
          <p>Copyright 2026 AA8 Corporation. MIT licensed.</p>
          <p>
            <a
              className="text-brand-ink underline"
              href="https://github.com/AA8Corp/math-toolbox"
            >
              Source code on GitHub
            </a>
          </p>
        </div>
      </footer>
    </div>
  )
}

export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route
          path="/tools/counters"
          element={<ToolPage entry={countersEntry} />}
        />
        <Route
          path="/tools/number-line"
          element={<ToolPage entry={numberLineEntry} />}
        />
        <Route
          path="/tools/fraction-bars"
          element={<ToolPage entry={fractionBarsEntry} />}
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

import { Link } from 'react-router-dom'
import { plannedTools, toolCards } from '../tools/catalog'

export function HomePage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl min-w-0 flex-col gap-10 px-4 py-8 sm:px-6 sm:py-12">
      <header className="flex max-w-3xl flex-col gap-4">
        <p className="bg-brand-soft text-brand-ink inline-flex w-fit rounded-full px-3 py-1 text-sm font-semibold">
          Version 0.1
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Math Toolbox
        </h1>
        <p className="text-lg">
          Free math tools for 6th grade. This is the digital companion to the
          AA8 Critical Thinking workbook. Use it on a phone or a Chromebook.
          After the first visit, the tools keep working with no internet.
        </p>
      </header>

      <section aria-labelledby="who-heading" className="max-w-3xl">
        <h2 id="who-heading" className="text-xl font-semibold">
          Who it is for
        </h2>
        <p className="mt-2 text-lg">
          Students working the workbook, and the instructors or parents sitting
          with them.
        </p>
      </section>

      <section aria-labelledby="tools-heading">
        <h2 id="tools-heading" className="text-xl font-semibold">
          Tools you can use
        </h2>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {toolCards.map((tool) => (
            <li key={tool.id} className="min-w-0">
              <Link
                to={tool.path}
                className="flex h-full flex-col gap-3 rounded-2xl border-2 border-zinc-300 bg-white p-5"
              >
                <h3 className="text-xl font-semibold">{tool.name}</h3>
                <p className="text-ink-muted flex-1 text-base">{tool.blurb}</p>
                <span className="text-brand-ink font-semibold underline">
                  Open tool
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="later-heading">
        <h2 id="later-heading" className="text-xl font-semibold">
          Still to come
        </h2>
        <p className="text-ink-muted mt-2 max-w-3xl">
          These tools are planned for later versions. Their names are reserved
          so a printed workbook can keep the same links.
        </p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {plannedTools.map((name) => (
            <li key={name} className="text-base">
              {name}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="about-heading" className="max-w-3xl">
        <h2 id="about-heading" className="text-xl font-semibold">
          About AA8
        </h2>
        <p className="mt-2 text-lg">
          AA8 Corporation is a 501(c)(3) STEM education nonprofit in Oxford,
          North Carolina. It serves youth in the Kerr-Tar and Granville County
          region. Math Toolbox is free so a student can work the sessions
          without buying physical manipulatives.
        </p>
      </section>
    </div>
  )
}

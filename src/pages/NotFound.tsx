import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">
        That page is not in the toolbox
      </h1>
      <p className="text-lg">
        The link may be old. The tools that are ready are on the home page.
      </p>
      <p>
        <Link to="/" className="text-brand-ink font-semibold underline">
          Back to all tools
        </Link>
      </p>
    </div>
  )
}

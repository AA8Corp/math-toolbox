import { useReducer } from 'react'
import { Link } from 'react-router-dom'
import type { ToolEntry } from '../tools/catalog'

export function ToolPage<S>({ entry }: { entry: ToolEntry<S> }) {
  // Same component type is reused when the hash route changes from one
  // tool to another. The key remounts the session so a counter mat state
  // is never handed to the number line.
  return <ToolSession key={entry.tool.id} entry={entry} />
}

function ToolSession<S>({ entry }: { entry: ToolEntry<S> }) {
  const { tool } = entry
  const [state, dispatch] = useReducer(tool.reducer, tool.initialState)
  const Component = tool.Component

  return (
    <article className="mx-auto flex w-full max-w-5xl min-w-0 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <p>
        <Link
          to="/"
          className="text-brand-ink text-base font-semibold underline"
        >
          All tools
        </Link>
      </p>
      <header className="flex max-w-3xl flex-col gap-3">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {tool.name}
        </h1>
        <p className="text-lg">{entry.intro}</p>
      </header>
      <Component state={state} dispatch={dispatch} />
    </article>
  )
}

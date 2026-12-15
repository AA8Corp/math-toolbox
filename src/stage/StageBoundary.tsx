import { Component, type ReactNode } from 'react'

export class StageBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true }
  }

  render() {
    if (this.state.failed) return this.props.fallback
    return this.props.children
  }
}

export function StageMessage({
  children,
  action,
}: {
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="flex h-full flex-col items-start justify-center gap-3 p-6">
      <p className="max-w-md text-lg">{children}</p>
      {action}
    </div>
  )
}

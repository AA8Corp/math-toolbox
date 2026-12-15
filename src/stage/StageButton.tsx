import type { ReactNode } from 'react'

export function StageButton({
  children,
  pressed,
  onClick,
  tone = 'quiet',
  disabled = false,
  label,
}: {
  children: ReactNode
  pressed?: boolean
  onClick: () => void
  tone?: 'quiet' | 'strong'
  disabled?: boolean
  label?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      {...(pressed === undefined ? {} : { 'aria-pressed': pressed })}
      className={
        tone === 'strong'
          ? 'bg-brand-ink inline-flex min-h-11 max-w-full items-center justify-center rounded-xl px-3 py-2 text-base font-semibold whitespace-nowrap text-white disabled:cursor-not-allowed disabled:opacity-60'
          : `inline-flex min-h-11 max-w-full items-center justify-center rounded-xl border-2 px-3 py-2 text-base font-semibold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60 ${
              pressed
                ? 'border-brand-ink bg-brand-soft text-brand-ink'
                : 'border-zinc-700 bg-white'
            }`
      }
    >
      {children}
    </button>
  )
}

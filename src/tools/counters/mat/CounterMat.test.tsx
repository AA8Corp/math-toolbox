import { useReducer } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { ToolAction } from '../../../types'
import { countersInitialState, countersReducer } from '../counters'
import { CounterMat } from './CounterMat'

function Harness() {
  const [state, dispatch] = useReducer(countersReducer, countersInitialState)
  return (
    <CounterMat
      state={state}
      dispatch={dispatch as (action: ToolAction) => void}
    />
  )
}

describe('CounterMat', () => {
  it('adds chips and a zero pair from the buttons', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    expect(screen.getByRole('status')).toHaveTextContent(/The mat is empty/)
    expect(screen.getByText('Yellow = positive (+)')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Add a yellow +' }))
    await user.click(screen.getByRole('button', { name: 'Add a red \u2212' }))
    expect(screen.getByText('1 + (\u22121) = 0')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(
      /1 zero pair cancels out/,
    )

    await user.click(screen.getByRole('button', { name: 'Add a zero pair' }))
    expect(screen.getByText(/Added a zero pair/)).toBeInTheDocument()
    expect(screen.getByText('2 + (\u22122) = 0')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear zero pairs' }))
    expect(screen.getByText(/Cleared 1 zero pair/)).toBeInTheDocument()
  })

  it('shows 2 − 3 as a story, not as five plus negative three', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Show 2 \u2212 3' }))
    expect(screen.getByRole('status')).toHaveTextContent(
      'Start with 2 yellow chips.',
    )
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('status')).toHaveTextContent(/only have 2/)
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('status')).toHaveTextContent(
      '1 red chip is left. So 2 \u2212 3 = \u22121.',
    )
    expect(screen.getByText('2 \u2212 3 = \u22121')).toBeInTheDocument()
  })

  it('flips the selected chip', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Add a yellow +' }))
    await user.click(screen.getByRole('button', { name: 'Flip this chip' }))
    expect(screen.getByText('\u22121')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(/red/)
  })

  it('keeps the original mat in Simple view', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Simple view' }))
    await user.click(screen.getByRole('button', { name: 'Add a yellow +' }))
    await user.click(screen.getByRole('button', { name: 'Add a red \u2212' }))
    expect(screen.getByText('1 + (\u22121) = 0')).toBeInTheDocument()
    expect(screen.getByText(/1 zero pair cancels out/i)).toBeInTheDocument()
  })

  it('turns sound off', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    const sound = screen.getByRole('button', { name: 'Sound on' })
    expect(sound).toHaveAttribute('aria-pressed', 'true')
    await user.click(sound)
    expect(screen.getByRole('button', { name: 'Sound off' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })
})

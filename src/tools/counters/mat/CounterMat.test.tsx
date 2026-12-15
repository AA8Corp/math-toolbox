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

    expect(screen.getByRole('status')).toHaveTextContent(/value is zero/i)
    await user.click(screen.getByRole('button', { name: 'Add a yellow +1' }))
    await user.click(screen.getByRole('button', { name: 'Add a red \u22121' }))
    expect(screen.getByText('(+1) + (\u22121) = 0')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(/No zero pairs yet/)

    await user.click(screen.getByRole('button', { name: 'Add a zero pair' }))
    expect(screen.getByRole('status')).toHaveTextContent(
      /1 zero pair is on the mat/,
    )
    expect(screen.getByText('(+2) + (\u22122) = 0')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear zero pairs' }))
    expect(screen.getByRole('status')).toHaveTextContent(/Cleared 1 zero pair/)
  })

  it('shows 2 − 3 as a story, not as five plus negative three', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Show 2 \u2212 3' }))
    expect(screen.getByText('2 + 0 + 0 + 0 = +2')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(/not the answer yet/)
    await user.click(
      screen.getByRole('button', { name: /Yellow \+1 3, in a zero pair/ }),
    )
    await user.click(screen.getByRole('button', { name: 'Put this chip away' }))
    expect(screen.getByText('2 \u2212 1 + 0 + 0 = +1')).toBeInTheDocument()
  })

  it('flips the selected chip', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Add a yellow +1' }))
    await user.click(screen.getByRole('button', { name: 'Flip this chip' }))
    expect(screen.getByText('(+0) + (\u22121) = \u22121')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(/red/)
  })

  it('keeps the original mat in Simple view', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Simple view' }))
    await user.click(screen.getByRole('button', { name: 'Add a yellow +1' }))
    await user.click(screen.getByRole('button', { name: 'Add a red \u22121' }))
    expect(screen.getByText('(+1) + (\u22121) = 0')).toBeInTheDocument()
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

import { useReducer } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { CountersTool } from './CountersTool'
import { countersInitialState, countersReducer } from './counters'

function Harness() {
  const [state, dispatch] = useReducer(countersReducer, countersInitialState)
  return <CountersTool state={state} dispatch={dispatch} />
}

describe('CountersTool', () => {
  it('adds counters from the keyboard and removes one', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    await user.click(screen.getByRole('button', { name: 'Add a yellow +' }))
    await user.click(screen.getByRole('button', { name: 'Add a red \u2212' }))

    expect(screen.getByText('1 + (\u22121) = 0')).toBeInTheDocument()
    expect(
      screen.getByText(
        '1 yellow, 1 red. 1 zero pair cancels out. Nothing left, so the value is 0.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('Yellow = positive (+)')).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Remove a yellow chip' }),
    )
    expect(screen.getByText('1 red. The value is \u22121.')).toBeInTheDocument()
  })
})

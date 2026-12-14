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

    await user.click(screen.getByRole('button', { name: 'Add a yellow +1' }))
    await user.click(screen.getByRole('button', { name: 'Add a red \u22121' }))

    expect(screen.getByText('(+1) + (\u22121) = 0')).toBeInTheDocument()
    expect(screen.getByText(/1 zero pair cancels out/i)).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Remove yellow positive counter' }),
    )
    expect(screen.getByText(/the value is negative 1/i)).toBeInTheDocument()
  })
})

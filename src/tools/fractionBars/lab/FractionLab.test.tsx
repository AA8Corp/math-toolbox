import { useReducer } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { ToolAction } from '../../../types'
import { FractionLab } from './FractionLab'
import { fractionBarsInitialState, fractionBarsReducer } from '../fractionBars'

function Harness() {
  const [state, dispatch] = useReducer(
    fractionBarsReducer,
    fractionBarsInitialState,
  )
  return (
    <FractionLab
      state={state}
      dispatch={dispatch as (action: ToolAction) => void}
    />
  )
}

describe('FractionLab', () => {
  it('splits a whole from the buttons and can show a match', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    expect(screen.getByRole('status')).toHaveTextContent(/Two whole bars/)
    await user.click(screen.getByRole('button', { name: 'Whole bar 1' }))
    await user.click(
      screen.getByRole('button', { name: 'Split into 2 halves' }),
    )
    expect(screen.getByRole('status')).toHaveTextContent('Split into 2 halves.')

    await user.click(screen.getByRole('button', { name: 'Show 2/4 on 1/2' }))
    expect(screen.getByRole('status')).toHaveTextContent(
      '2/4 equals 1/2. They are the same amount.',
    )
  })

  it('keeps the original bars in Simple view', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    await user.click(screen.getByRole('button', { name: 'Simple view' }))
    expect(
      screen.getByText('Bar A (1/4) is equal to Bar B (1/4).'),
    ).toBeInTheDocument()
    await user.click(
      screen.getByRole('button', { name: 'Shade one more part on Bar A' }),
    )
    expect(
      screen.getByText('Bar A (2/4 = 1/2) is greater than Bar B (1/4).'),
    ).toBeInTheDocument()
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

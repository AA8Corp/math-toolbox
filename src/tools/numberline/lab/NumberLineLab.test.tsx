import { useReducer } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { ToolAction } from '../../../types'
import { numberLineInitialState, numberLineReducer } from '../numberline'
import { NumberLineLab } from './NumberLineLab'

function Harness() {
  const [state, dispatch] = useReducer(
    numberLineReducer,
    numberLineInitialState,
  )
  return (
    <NumberLineLab
      state={state}
      dispatch={dispatch as (action: ToolAction) => void}
    />
  )
}

describe('NumberLineLab', () => {
  it('jumps from the buttons and builds the equation', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    expect(screen.getByText('The point is at zero.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Jump left by 1' }))
    expect(screen.getByText('0 \u2212 1 = \u22121')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Jump right by 1' }))
    expect(screen.getByText('0 \u2212 1 + 1 = 0')).toBeInTheDocument()
  })

  it('keeps keyboard moves in Simple view', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Simple view' }))
    const zero = screen.getByRole('radio', { name: 'zero' })
    zero.focus()
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('radio', { name: 'negative 1' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    await user.click(screen.getByRole('button', { name: 'Jump right by 1' }))
    expect(screen.getByText('\u22121 + 1 = 0')).toBeInTheDocument()
  })

  it('turns sound off', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    await user.click(screen.getByRole('button', { name: 'Sound on' }))
    expect(screen.getByRole('button', { name: 'Sound off' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })
})

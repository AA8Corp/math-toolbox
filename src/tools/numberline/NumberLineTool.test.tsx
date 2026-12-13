import { useReducer } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { NumberLineTool } from './NumberLineTool'
import { numberLineInitialState, numberLineReducer } from './numberline'

function Harness() {
  const [state, dispatch] = useReducer(
    numberLineReducer,
    numberLineInitialState,
  )
  return <NumberLineTool state={state} dispatch={dispatch} />
}

describe('NumberLineTool', () => {
  it('jumps from the buttons and moves with the arrow keys', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    const zero = screen.getByRole('radio', { name: 'zero' })
    zero.focus()
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('radio', { name: 'negative 1' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    expect(screen.getByText('The point is at negative 1.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Jump right by 1' }))
    expect(screen.getByText('\u22121 + 1 = 0')).toBeInTheDocument()
  })
})

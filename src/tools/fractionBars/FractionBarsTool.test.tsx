import { useReducer } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { FractionBarsTool } from './FractionBarsTool'
import { fractionBarsInitialState, fractionBarsReducer } from './fractionBars'

function Harness() {
  const [state, dispatch] = useReducer(
    fractionBarsReducer,
    fractionBarsInitialState,
  )
  return <FractionBarsTool state={state} dispatch={dispatch} />
}

describe('FractionBarsTool', () => {
  it('shades a part and announces the comparison', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    expect(
      screen.getByText('Bar A (1/4) is equal to Bar B (1/4).'),
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Shade one more part on Bar A' }),
    )
    expect(
      screen.getByText('Bar A (2/4 = 1/2) is greater than Bar B (1/4).'),
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Bar A part 2 of 4, shaded' }),
    )
    expect(
      screen.getByText('Bar A (1/4) is equal to Bar B (1/4).'),
    ).toBeInTheDocument()
  })
})

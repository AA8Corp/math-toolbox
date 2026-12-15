import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { countersEntry, numberLineEntry } from '../tools/catalog'
import { ToolPage } from './ToolPage'

describe('ToolPage', () => {
  it('wires the counter mat reducer', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <ToolPage entry={countersEntry} />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { level: 1, name: 'Two-Color Counter Mat' }),
    ).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Add a yellow +1' }))
    expect(screen.getByText(/the value is positive 1/i)).toBeInTheDocument()
  })

  it('starts a fresh tool when the route changes', async () => {
    const user = userEvent.setup()
    function Switcher() {
      const [id, setId] = useState<'counters' | 'numberline'>('counters')
      return (
        <>
          <button type="button" onClick={() => setId('numberline')}>
            Open the number line
          </button>
          {id === 'counters' ? (
            <ToolPage entry={countersEntry} />
          ) : (
            <ToolPage entry={numberLineEntry} />
          )}
        </>
      )
    }

    render(
      <MemoryRouter>
        <Switcher />
      </MemoryRouter>,
    )
    await user.click(
      screen.getByRole('button', { name: 'Open the number line' }),
    )
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Interactive Number Line',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('The point is at zero.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Simple view' }))
    expect(screen.getByRole('radio', { name: 'zero' })).toBeChecked()
  })
})

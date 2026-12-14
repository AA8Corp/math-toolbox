import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { countersEntry } from '../tools/catalog'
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
})

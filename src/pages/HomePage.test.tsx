import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { HomePage } from './HomePage'

describe('HomePage', () => {
  it('links to each ready tool', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('heading', { level: 1, name: 'Math Toolbox' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /two-color counter mat/i }),
    ).toHaveAttribute('href', '/tools/counters')
    expect(
      screen.getByRole('link', { name: /interactive number line/i }),
    ).toHaveAttribute('href', '/tools/number-line')
    expect(
      screen.getByRole('link', { name: /fraction bar lab/i }),
    ).toHaveAttribute('href', '/tools/fraction-bars')
    expect(screen.getByText(/501\(c\)\(3\)/)).toBeInTheDocument()
  })
})

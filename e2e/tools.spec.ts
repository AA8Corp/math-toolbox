import { expect, test, type Page } from '@playwright/test'

async function expectNoPageOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement
    return doc.scrollWidth - doc.clientWidth
  })
  expect(overflow).toBeLessThanOrEqual(1)
}

test.describe('tools', () => {
  test('counter mat adds a zero pair', async ({ page }) => {
    test.setTimeout(90_000)
    await page.goto('/#/tools/counters')
    await expect(
      page.getByRole('heading', { level: 1, name: 'Two-Color Counter Mat' }),
    ).toBeVisible()
    await expect(page.locator('canvas')).toBeVisible({ timeout: 60_000 })
    await page.getByRole('button', { name: 'Add a yellow +' }).click()
    await page.getByRole('button', { name: 'Add a red \u2212' }).click()
    await expect(page.getByText('1 + (\u22121) = 0')).toBeVisible()
    await expect(page.getByText('Yellow = positive (+)')).toBeVisible()
    await page.getByRole('button', { name: 'Add a zero pair' }).click()
    await expect(page.getByRole('status')).toContainText(/zero pair/i)

    await page.getByRole('button', { name: 'Simple view' }).click()
    await page.getByRole('button', { name: 'Add a yellow +' }).click()
    await page.getByRole('button', { name: 'Add a red \u2212' }).click()
    await expect(page.getByText(/1 zero pair cancels out/i)).toBeVisible()
  })

  test('number line jumps and moves by keyboard', async ({ page }) => {
    test.setTimeout(90_000)
    await page.goto('/#/tools/number-line')
    await expect(page.locator('canvas')).toBeVisible({ timeout: 60_000 })
    await page.getByRole('button', { name: 'Jump left by 1' }).click()
    await expect(
      page.getByText('0 \u2212 1 = \u22121', { exact: true }),
    ).toBeVisible()
    await page.getByRole('button', { name: 'Jump right by 1' }).click()
    await expect(
      page.getByText('0 \u2212 1 + 1 = 0', { exact: true }),
    ).toBeVisible()

    await page.getByRole('button', { name: 'Simple view' }).click()
    await page.getByRole('radio', { name: 'zero' }).focus()
    await page.keyboard.press('ArrowLeft')
    await expect(
      page.getByRole('radio', { name: 'negative 1', exact: true }),
    ).toBeChecked()
    await page.getByRole('button', { name: 'Jump right by 1' }).click()
    await expect(
      page.getByText('\u22121 + 1 = 0', { exact: true }),
    ).toBeVisible()
  })

  test('fraction lab loads the 3D table and compares by stacking', async ({
    page,
  }) => {
    test.setTimeout(90_000)
    await page.goto('/#/tools/fraction-bars')
    await expect(
      page.getByRole('heading', { level: 1, name: 'Fraction Bar Lab' }),
    ).toBeVisible()
    await expect(page.locator('canvas')).toBeVisible({ timeout: 60_000 })
    await expect(page.getByRole('status')).toContainText('Two whole bars')

    await page.getByRole('button', { name: 'Whole bar 1' }).click()
    await page.getByRole('button', { name: 'Split into 2 halves' }).click()
    await expect(page.getByRole('status')).toContainText('Split into 2 halves.')

    await page.getByRole('button', { name: 'Half 2' }).click()
    await page.getByRole('button', { name: 'Move to another row' }).click()
    await page.getByRole('button', { name: 'Split into 2 fourths' }).click()
    await page.getByRole('button', { name: 'Stack on another bar' }).click()
    await page.getByRole('button', { name: 'Fourth 1' }).click()
    await page.getByRole('button', { name: 'Stack on another bar' }).click()
    await expect(page.getByRole('status')).toContainText('2/4 equals 1/2')

    await page.getByRole('button', { name: 'Simple view' }).click()
    await page
      .getByRole('button', { name: 'Shade one more part on Bar A' })
      .click()
    await expect(
      page.getByText('Bar A (2/4 = 1/2) is greater than Bar B (1/4).', {
        exact: true,
      }),
    ).toBeVisible()
  })

  test('each tool fits a phone width', async ({ page }) => {
    test.setTimeout(90_000)
    await page.setViewportSize({ width: 390, height: 844 })
    for (const path of [
      '/#/tools/counters',
      '/#/tools/number-line',
      '/#/tools/fraction-bars',
    ]) {
      await page.goto(path)
      await expect(page.locator('canvas')).toBeVisible({ timeout: 60_000 })
      await expectNoPageOverflow(page)
    }
  })
})

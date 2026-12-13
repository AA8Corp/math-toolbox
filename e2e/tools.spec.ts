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
    await page.goto('/#/tools/counters')
    await expect(
      page.getByRole('heading', { level: 1, name: 'Two-Color Counter Mat' }),
    ).toBeVisible()
    await page.getByRole('button', { name: 'Add a yellow +1' }).click()
    await page.getByRole('button', { name: 'Add a red \u22121' }).click()
    await expect(page.getByText('(+1) + (\u22121) = 0')).toBeVisible()
    await expect(page.getByText(/1 zero pair cancels out/i)).toBeVisible()
  })

  test('number line jumps and moves by keyboard', async ({ page }) => {
    await page.goto('/#/tools/number-line')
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

  test('fraction bars compare after shading', async ({ page }) => {
    await page.goto('/#/tools/fraction-bars')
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
    await page.setViewportSize({ width: 390, height: 844 })
    for (const path of [
      '/#/tools/counters',
      '/#/tools/number-line',
      '/#/tools/fraction-bars',
    ]) {
      await page.goto(path)
      await expectNoPageOverflow(page)
    }
  })
})

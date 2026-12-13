import { expect, test, type Page } from '@playwright/test'

async function expectNoPageOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement
    return doc.scrollWidth - doc.clientWidth
  })
  expect(overflow).toBeLessThanOrEqual(1)
}

test.describe('app shell', () => {
  test('home page lists the tools', async ({ page }) => {
    await page.goto('/')

    await expect(page).toHaveTitle(/math\s*toolbox/i)
    await expect(
      page.getByRole('heading', { level: 1, name: 'Math Toolbox' }),
    ).toBeVisible()
    await expect(
      page.getByRole('link', { name: /two-color counter mat/i }),
    ).toBeVisible()
    await expect(
      page.getByRole('link', { name: /interactive number line/i }),
    ).toBeVisible()
    await expect(
      page.getByRole('link', { name: /fraction bar lab/i }),
    ).toBeVisible()
  })

  test('unknown routes offer a way home', async ({ page }) => {
    await page.goto('/#/nope')
    await expect(
      page.getByRole('heading', { name: /not in the toolbox/i }),
    ).toBeVisible()
    await page.getByRole('link', { name: 'Back to all tools' }).click()
    await expect(
      page.getByRole('heading', { level: 1, name: 'Math Toolbox' }),
    ).toBeVisible()
  })

  test('home page fits a phone width', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await expectNoPageOverflow(page)
  })
})

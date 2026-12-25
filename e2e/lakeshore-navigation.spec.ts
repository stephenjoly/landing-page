import { test, expect } from '@playwright/test'

// Headless Chromium normally hides the scrollbar, masking this layout shift.
test.use({
  launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] },
  // The full biography fits at this height while Home and Work still scroll.
  viewport: { width: 1440, height: 1440 },
})

test('the Lakeshore links stay put when only About fits without scrolling', async ({
  page,
}) => {
  await page.route('**/*', (route) =>
    ['127.0.0.1', 'localhost'].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  )
  await page.goto('/lakeshore')
  const nav = page.getByRole('navigation', { name: 'Main' })
  await expect(nav).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  const positions = () =>
    nav.getByRole('link').evaluateAll((links) =>
      links.map((link) => {
        const { x, y } = link.getBoundingClientRect()
        return { x, y }
      }),
    )
  const home = await positions()
  for (const label of ['About', 'Work', 'About', 'Home']) {
    const link = nav.getByRole('link', { name: label, exact: true })
    await link.click()
    await expect(link).toHaveAttribute('aria-current', 'page')
    expect(
      await page.evaluate(
        () => document.documentElement.scrollHeight > innerHeight,
      ),
    ).toBe(label !== 'About')
    expect(await positions()).toEqual(home)
  }
})

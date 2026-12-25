import { test, expect, type Page } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) =>
    ['127.0.0.1', 'localhost'].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  )
})

async function start(page: Page, utc = '2026-12-16T03:38:00Z') {
  await page.clock.setFixedTime(new Date(utc))
  await page.goto('/lakeshore')
  await expect(page.locator('canvas.waterfront')).toHaveAttribute(
    'data-solar-altitude',
    /\d/,
  )
}

// A desktop scrollbar may reserve part of the viewport even at phone widths.
async function expectNoHorizontalScroll(page: Page) {
  const { scrollWidth, contentWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    contentWidth: document.body.clientWidth,
  }))
  expect(scrollWidth).toBe(contentWidth)
}

test('Live, presets and the clock agree on the displayed scene', async ({
  page,
}) => {
  await start(page)
  const lake = page.locator('canvas.waterfront')
  const clock = page.locator('.solar > button')
  const pick = (name: string) =>
    page.getByRole('button', { name, exact: true }).click()
  await expect(clock).toContainText('10:38 PM')
  await expect(lake).toHaveAttribute('data-light', 'night')
  await expect(lake).not.toHaveAttribute('data-sun-x', /./)
  await pick('Sunrise')
  await expect(lake).toHaveAttribute('data-sun-x', '1141.00')
  await expect(clock).toContainText('7:44 AM')
  await pick('Noon')
  await expect(lake).toHaveAttribute('data-sun-x', '720.00')
  await expect(lake).toHaveAttribute('data-sun-y', '55.00')
  await expect(clock).toContainText('12:00 PM')
  await pick('Sunset')
  await expect(lake).toHaveAttribute('data-sun-x', '299.00')
  await expect(clock).toContainText('4:41 PM')
  await clock.click()
  const slider = page.getByRole('slider', { name: 'Preview Toronto time' })
  await expect(slider).toHaveValue('1001')
  await slider.fill('720')
  await expect(lake).toHaveAttribute('data-sun-x', '720.00')
  await slider.press('ArrowRight')
  await expect(clock).toContainText('12:01 PM')
  await page.keyboard.press('Escape')
  await expect(slider).toHaveCount(0)
  await expect(clock).toBeFocused()
  await expect(lake).toHaveAttribute('data-sun-x', '299.00')
  await clock.click()
  await page
    .locator('.sunPanel')
    .getByRole('button', { name: /Sunrise/ })
    .click()
  await expect(slider).toHaveValue('464')
  await expect(lake).toHaveAttribute('data-sun-x', '1141.00')
  await page
    .locator('.sunPanel')
    .getByRole('button', { name: /Sunset/ })
    .click()
  await expect(lake).toHaveAttribute('data-sun-x', '299.00')
  await pick('Now')
  await expect(lake).toHaveAttribute('data-light', 'night')
  await expect(clock).toContainText('10:38 PM')
  await expect(slider).toHaveValue('1358')
  await page.locator('.lakeHero').click({ position: { x: 88, y: 150 } })
  await expect(slider).toHaveCount(0)
  await expect(
    page.getByRole('button', { name: 'Live', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
})

test('The solar preview keeps the actions steady and lighting in reach', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await start(page)
  await page.evaluate(() => document.fonts.ready)
  const actions = page.locator('.lakeHero .heroActions')
  for (const [width, height] of [
    [1366, 768],
    [1280, 720],
    [501, 800],
    [375, 667],
  ]) {
    await page.setViewportSize({ width, height })
    await expect(page.locator('.lakeHero .picker')).toBeInViewport({ ratio: 1 })
    const before = await actions.boundingBox()
    await page.locator('.solar > button').click()
    const panel = await page.locator('.sunPanel').boundingBox()
    const after = await actions.boundingBox()
    if (!before || !panel || !after) throw Error('Missing hero controls')
    expect(panel.y + panel.height + 10).toBeLessThan(after.y)
    expect(Math.abs(after.y - before.y)).toBeLessThan(2)
    await page.keyboard.press('Escape')
  }
})

test('scrubbing across civil dusk keeps the sky continuous in both directions', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await start(page)
  await page.locator('.solar > button').click()
  const slider = page.getByRole('slider', { name: 'Preview Toronto time' })
  async function sample(minute: number) {
    await slider.fill(String(minute))
    return page
      .locator('canvas.waterfront')
      .evaluate((el: HTMLCanvasElement) => ({
        depth: Number(el.dataset.twilight),
        sky: Array.from(el.getContext('2d')!.getImageData(50, 16, 1, 1).data),
      }))
  }
  // Dec 15 in Toronto. The sun crosses −6° between 5:14 and 5:15 pm.
  const frames = []
  for (const minute of [
    1001, 1016, 1028, 1033, 1034, 1035, 1040, 1050, 1068, 1076,
  ]) {
    const frame = await sample(minute)
    if (frames.length)
      expect(frame.depth).toBeGreaterThan(frames[frames.length - 1].depth)
    frames.push(frame)
  }
  expect(frames[0].depth).toBe(0)
  expect(frames[frames.length - 1].depth).toBe(1)
  for (const step of [4, 5]) {
    const before = frames[step - 1].sky
    const after = frames[step].sky
    expect(before[0]).toBeGreaterThan(after[0])
    for (const [channel, value] of before.entries()) {
      expect(Math.abs(value - after[channel])).toBeLessThan(14)
    }
  }
  expect(await sample(1034)).toEqual(frames[4])
})

test('the noon sun stays circular when the skyline changes size', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await start(page, '2026-12-15T17:00:00Z')
  const canvas = page.locator('canvas.waterfront')
  await expect(canvas).toHaveAttribute('data-sun-x', '720.00')
  // Measure the painted disk, excluding the translucent glow. Convert
  // both diameters from canvas pixels to the size the visitor sees.
  const difference = () =>
    canvas.evaluate((el: HTMLCanvasElement) => {
      const x = Number(el.dataset.sunX) * 2
      const y = Number(el.dataset.sunY) * 2
      const ctx = el.getContext('2d')!
      const diameter = (line: ImageData) => {
        let count = 0
        for (let i = 0; i < line.data.length; i += 4) {
          if (line.data[i] - line.data[i + 2] > 48) count++
        }
        if (count < 10) throw new Error('Could not find the sun')
        return count
      }
      const across = diameter(ctx.getImageData(x - 60, y, 120, 1))
      const down = diameter(ctx.getImageData(x, y - 60, 1, 120))
      const { width, height } = el.getBoundingClientRect()
      return Math.abs((across * width) / el.width - (down * height) / el.height)
    })
  for (const [width, height] of [
    [1920, 1080],
    [2560, 1080],
    [1920, 720],
    [1200, 900],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    await expect.poll(difference).toBeLessThan(1.5)
  }
})

test('the sun sets behind roofs and the crescent travels through midnight', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await start(page)
  await page.locator('.solar > button').click()
  const slider = page.getByRole('slider')
  const canvas = page.locator('canvas.waterfront')
  const sample = async (minute: number) => {
    await slider.fill(String(minute))
    return canvas.evaluate((el: HTMLCanvasElement) => {
      const { sunX, sunY, moonX, moonY } = el.dataset
      const context = el.getContext('2d')!
      // The portion above the roof stays bright as the building hides the base.
      const green = (y: number) =>
        context.getImageData(284 * 2, y * 2, 1, 1).data[1]
      return {
        x: Number(sunX),
        y: Number(sunY),
        moon: Number(moonX),
        height: Number(moonY),
        sky: green(161),
        building: green(178),
      }
    })
  }
  const sunset = await sample(1001)
  const partial = await sample(1015)
  expect(partial.x).toBeLessThan(sunset.x)
  expect(partial.y).toBeGreaterThan(sunset.y + 30)
  expect(partial.sky).toBeGreaterThan(230)
  expect(partial.building).toBeLessThan(215)
  expect((await sample(1021)).sky).toBeLessThan(200)
  const dusk = await sample(1050)
  const night = await sample(1200)
  const midnight = await sample(0)
  const morning = await sample(180)
  expect(dusk.moon).toBeGreaterThan(night.moon)
  expect(night.moon).toBeGreaterThan(midnight.moon)
  expect(midnight.moon).toBe(720)
  expect(midnight.height).toBeLessThan(night.height)
  expect(morning.moon).toBeLessThan(midnight.moon)
  expect(morning.height).toBeGreaterThan(midnight.height)
  expect(await sample(1015)).toEqual(partial)
})

test('gulls settle before sunset while the boats stay out until dusk', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await start(page, '2026-12-21T12:50:00Z')
  const lake = page.locator('canvas.waterfront')
  // Sample the sky above the roofs and the strip where the masts cross
  // the skyline. Neither region includes the animated surface of the lake.
  const sample = () =>
    lake.evaluate((canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext('2d')!
      const pixels = (x: number, y: number, w: number, h: number) =>
        ctx
          .getImageData(x * 2, y * 2, w * 2, h * 2)
          .data.reduce((hash, v) => (Math.imul(hash, 31) + v) | 0, 0)
      return {
        sky: pixels(680, 32, 530, 160),
        // At these two times the early and late crossings are both
        // near the left shore, travelling in opposite directions.
        masts: pixels(0, 208, 400, 22),
      }
    })
  const morning = await sample()
  await expect.poll(async () => (await sample()).sky).not.toBe(morning.sky)
  await expect.poll(async () => (await sample()).masts).not.toBe(morning.masts)
  await page.locator('.solar > button').click()
  // 4:20 pm in Toronto. The sun and sails are still up, but the gulls
  // should already be behind the skyline.
  await page.getByRole('slider').fill('980')
  await expect(lake).toHaveAttribute('data-twilight', '0.0000')
  const afternoon = await sample()
  await expect
    .poll(async () => (await sample()).masts)
    .not.toBe(afternoon.masts)
  expect((await sample()).sky).toBe(afternoon.sky)
  await page.getByRole('slider').fill('1320')
  await expect(lake).toHaveAttribute('data-twilight', '1.0000')
  const night = await sample()
  await page.waitForTimeout(500)
  expect(await sample()).toEqual(night)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.getByRole('slider').fill('470')
  await expect(lake).toHaveAttribute('data-light', 'sunrise')
  const still = await sample()
  await page.waitForTimeout(300)
  expect(await sample()).toEqual(still)
})

test('Now glides across midnight with the moon and yields to the next scrub', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await start(page, '2026-12-21T05:45:00Z')
  await page.locator('.solar > button').click()
  const slider = page.getByRole('slider')
  await slider.fill('1380') // 11 PM back to 12:45 AM
  const trip = await page
    .locator('.sunReadout button')
    .evaluate(async (button: HTMLButtonElement) => {
      const line = document.querySelector<SVGGElement>('.sunTrack svg > g')!
      const sky =
        document.querySelector<HTMLCanvasElement>('canvas.waterfront')!
      const samples = []
      const start = performance.now()
      button.click()
      while (performance.now() - start < 3000) {
        await new Promise(requestAnimationFrame)
        const x = line.transform.baseVal.getItem(0).matrix.e
        const minute = Math.round(((x - 8) * 1440) / 284)
        samples.push({ minute, moon: Number(sky.dataset.moonX) })
        if (minute === 45) break
      }
      return samples
    })
  const minutes = trip.map(({ minute }) =>
    minute < 720 ? minute + 1440 : minute,
  )
  expect(minutes.at(-1)).toBe(1485)
  expect(minutes.every((t, i) => t >= (minutes[i - 1] ?? 1380))).toBe(true)
  expect(minutes.some((t) => t > 1380 && t < 1440)).toBe(true)
  expect(minutes.some((t) => t > 1440 && t < 1485)).toBe(true)
  expect(trip.every(({ moon }) => Number.isFinite(moon))).toBe(true)
  expect(trip[0].moon).toBeGreaterThan(720)
  expect(trip.at(-1)!.moon).toBeLessThan(720)
  await expect(slider).toBeFocused()

  // Start a second glide, then take control before it reaches Now.
  await slider.fill('620')
  await page.locator('.sunReadout button').click()
  await page.waitForFunction(() => {
    const marker = document.querySelector<SVGGElement>('.sunTrack svg > g')!
    const x = marker.transform.baseVal.getItem(0).matrix.e
    return x < 125 && x > 35
  })
  await slider.fill('720')
  await expect(page.locator('canvas.waterfront')).toHaveAttribute(
    'data-sun-x',
    '720.00',
  )
  await expect(page.locator('.sunTrack svg > g')).toHaveAttribute(
    'transform',
    'translate(150 0)',
  )
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.locator('.sunReadout button').click()
  await expect(slider).toHaveValue('45')
  await expect(page.locator('.sunTrack svg > g')).toHaveAttribute(
    'transform',
    'translate(16.875 0)',
  )
})

test('a Night transition can reverse from its current sky', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await start(page, '2026-12-15T21:40:00Z')
  const lake = page.locator('canvas.waterfront')
  await page.locator('[data-choice="sunset"]').click()
  await expect(lake).toHaveAttribute('data-twilight', '0.0000')
  await page.locator('[data-choice="night"]').click()
  await page.waitForFunction(
    () => {
      const depth = Number(
        document.querySelector<HTMLCanvasElement>('canvas.waterfront')?.dataset
          .twilight,
      )
      return depth > 0.2 && depth < 0.9
    },
    undefined,
    { timeout: 3500 },
  )
  await page.locator('[data-choice="sunset"]').click()
  await expect(lake).toHaveAttribute('data-twilight', '0.0000')
  await expect(lake).toHaveAttribute('data-light', 'sunset')
  await page.locator('[data-choice="night"]').click()
  await expect(lake).toHaveAttribute('data-twilight', '1.0000')
  await expect(lake).toHaveAttribute('data-light', 'night')
})

test('Toronto time stays local abroad, including the two 1:30s in autumn', async ({
  browser,
}) => {
  const context = await browser.newContext({
    timezoneId: 'Asia/Tokyo',
    reducedMotion: 'reduce',
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  })
  try {
    const page = await context.newPage()
    await page.route('**/*', (route) =>
      route.request().url().startsWith('http://127.0.0.1:')
        ? route.continue()
        : route.abort(),
    )
    await start(page, '2026-11-01T05:30:00Z')
    await page.locator('.solar > button').click()
    const slider = page.getByRole('slider')
    await expect(slider).toHaveAttribute('max', '1499')
    await expect(slider).toHaveValue('90')
    await expect(slider).toHaveAttribute('aria-valuetext', /1:30 AM EDT/)
    await slider.fill('150')
    await expect(slider).toHaveAttribute('aria-valuetext', /1:30 AM EST/)
    await slider.fill('780')
    await expect(page.locator('canvas.waterfront')).toHaveAttribute(
      'data-sun-x',
      '720.00',
    )
    await expect(page.locator('canvas.waterfront')).toHaveAttribute(
      'data-renderer',
      'ink',
    )
    await expectNoHorizontalScroll(page)
    await page.clock.setFixedTime(new Date('2026-11-02T05:01:00Z'))
    await page.evaluate(() => window.dispatchEvent(new Event('pageshow')))
    await expect(slider).toHaveAttribute('max', '1439')
    await expect(slider).toHaveValue('1')
    await slider.tap()
    await expect(slider).toHaveValue('720')
    await slider.press('ArrowRight')
    await expect(slider).toHaveValue('721')
  } finally {
    await context.close()
  }
})

test('A real drag follows the arc, even without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (kind: string, ...args: unknown[]) {
        return kind.startsWith('webgl')
          ? null
          : Reflect.apply(get, this, [kind, ...args])
      },
    })
  })
  await start(page, '2026-06-21T12:00:00Z')
  const canvas = page.locator('canvas.waterfront')
  await expect(canvas).toHaveAttribute('data-renderer', 'ink')
  await page.locator('.solar > button').click()
  const box = await page.getByRole('slider').boundingBox()
  if (!box) throw Error('Missing time slider')
  const move = (x: number) =>
    page.mouse.move(box.x + x * box.width, box.y + box.height / 2)
  await move(0.35)
  await page.mouse.down()
  await expect
    .poll(async () =>
      parseFloat((await canvas.getAttribute('data-sun-x')) ?? ''),
    )
    .toBeGreaterThan(850)
  await move(0.5)
  await expect(canvas).toHaveAttribute('data-sun-x', '720.00')
  await move(0.5 - 1 / box.width)
  await expect(page.getByRole('slider')).toHaveValue('720')
  await move(0.65)
  await expect
    .poll(async () =>
      parseFloat((await canvas.getAttribute('data-sun-x')) ?? ''),
    )
    .toBeLessThan(600)
  await page.mouse.up()
  await expect(canvas).toHaveAttribute('data-light', 'daylight')
  // Target one pixel inside each marker. The keyboard must still be
  // able to move one minute away from a snapped value.
  const markers = page.locator('.sunTrack svg > circle')
  for (const [i, value] of [336, 1263].entries()) {
    const dot = await markers.nth(i).boundingBox()
    if (!dot) throw Error('Missing horizon marker')
    await page.mouse.click(dot.x + dot.width / 2 + 1, dot.y + dot.height / 2)
    const slider = page.getByRole('slider')
    await expect(slider).toHaveValue(String(value))
    await slider.press('ArrowRight')
    await expect(slider).toHaveValue(String(value + 1))
  }
})

test('Off the clock responds to side clicks, two-finger scroll, zoom and Escape', async ({
  page,
}) => {
  await start(page)
  await page.getByRole('button', { name: /Off the clock/ }).click()
  const album = page.getByRole('dialog', { name: 'Off the clock' })
  const caption = album.locator('.galleryCaption')
  const centre = album.getByRole('button', { name: /^Enlarge / })
  const sides = album.getByRole('button', { name: /^Centre / })
  await expect(centre).toHaveCount(1)
  await expect(centre).toHaveCSS('cursor', 'zoom-in')
  await expect(sides).toHaveCount(4)
  await expect(caption).toContainText('Cala Mariolu')
  const { width, height } = await album.evaluate((el) => ({
    width: el.clientWidth,
    height: el.clientHeight,
  }))
  // Only the inner edge of each side photo is visible on a phone.
  for (const [title, x] of [
    ['Hydrangea trail', width * 0.91],
    ['Cala Mariolu', width * 0.09],
  ] as const) {
    const position = { x, y: height / 2 }
    await album.hover({ position })
    const hovered = album.locator('.galleryPhoto:hover')
    await expect(hovered).toHaveAccessibleName('Centre ' + title)
    await expect(hovered).toHaveCSS('cursor', 'pointer')
    await album.click({ position })
    await expect(album).toHaveAttribute('data-zoom', 'false')
    await expect(centre).toContainText(title)
    await expect(caption).toContainText(title)
  }
  await album.hover()
  await page.mouse.wheel(90, 0)
  await expect(caption).toContainText('Azores')
  await page.keyboard.press('ArrowRight')
  await expect(caption).toContainText('On the slopes')
  await centre.click()
  await expect(album).toHaveAttribute('data-zoom', 'true')
  await expect(caption).toContainText('Mont-Tremblant')
  await expect
    .poll(() =>
      album.evaluate((el) => {
        const photo = el.querySelector('[data-place="0"]')!
        return (
          photo.clientWidth === el.clientWidth &&
          photo.clientHeight === el.clientHeight
        )
      }),
    )
    .toBe(true)
  await page.keyboard.press('Escape')
  await expect(album).toHaveAttribute('data-zoom', 'false')
  await expect(caption).toContainText('On the slopes')
  await page.keyboard.press('ArrowRight')
  await expect(caption).toContainText('Ride to Conquer Cancer')
  await expect(caption).toContainText('Deloitte')
  await page.keyboard.press('Escape')
  await expect(album).toBeHidden()
})

test('Website history opens the original site directly and keeps case links in that edition', async ({
  page,
}) => {
  await page.goto('/lakeshore')
  const history = page.getByRole('link', {
    name: 'See the history of my personal website',
  })
  await expect(history).toHaveAttribute('href', '/history/v1')
  await history.click()
  await expect(page).toHaveURL(/\/history\/v1$/)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    /noindex/,
  )
  await expect(page.locator('main h1')).toContainText('Product-minded builder')
  const project = page.locator('a[data-home-project]').first()
  await expect(project).toHaveAttribute(
    'href',
    /^\/history\/v1\/projects\?tab=consulting&case=.+/,
  )
  await page.goto((await project.getAttribute('href'))!)
  await expect(
    page.getByRole('region', { name: 'Project details' }),
  ).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL(/\/history\/v1\/projects\?tab=consulting$/)
  await page.getByRole('button', { name: /^Coding / }).click()
  await expect(page).toHaveURL(/\/history\/v1\/projects\?tab=coding$/)
  await page.getByRole('link', { name: 'Back to the redesign' }).click()
  await expect(page).toHaveURL(/\/lakeshore$/)
  await expect(history).toBeVisible()
})

test('Website history keeps mobile navigation local to Version 1', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/history')
  await expect(page).toHaveURL(/\/history\/v1$/)
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  await page.getByRole('link', { name: 'CV', exact: true }).first().click()
  await expect(page).toHaveURL(/\/history\/v1\/cv$/)
  await expect(page.locator('#deloitte-projects-link')).toHaveAttribute(
    'href',
    '/history/v1/projects?tab=consulting',
  )
  await expect(page.locator('main a[download]').first()).toHaveAttribute(
    'href',
    /^\/files\//,
  )
  await expectNoHorizontalScroll(page)
  await page.locator('footer').getByRole('link', { name: 'Home' }).click()
  await expect(page).toHaveURL(/\/history\/v1$/)
  await page.goto('/')
  await expect(
    page.getByRole('navigation', { name: 'Website history' }),
  ).toHaveCount(0)
  await expect(page.locator('footer a[href="/cv"]')).toBeVisible()
})

test('The glass highlight stretches, retargets mid-slide and follows Back', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await start(page)
  const nav = page.getByRole('navigation', { name: 'Main' })
  const current = nav.locator('[aria-current="page"]')
  const glass = current.locator('.navPill')
  const bounds = () =>
    glass.evaluate((el) => {
      const { x, width } = el.getBoundingClientRect()
      return { x, width }
    })
  // Freeze each slide before paint so this also works on slow CI runners.
  await nav.evaluate((row) => {
    new MutationObserver(() => {
      for (const a of row.getAnimations({ subtree: true })) {
        if (a.id !== 'lakeshore-nav' || a.playState === 'paused') continue
        a.pause()
        a.currentTime = Number(a.effect?.getTiming().duration) * 0.32
      }
    }).observe(row, { subtree: true, attributes: true })
  })
  const home = await bounds()
  await nav.getByText('About').click()
  await expect(current).toHaveText('About')
  const moving = await bounds()
  const about = await current.boundingBox()
  if (!about) throw Error('Missing About link')
  expect(moving.x).toBeGreaterThan(home.x)
  expect(moving.x).toBeLessThan(about.x)
  expect(moving.width).toBeGreaterThan(Math.max(home.width, about.width))

  await nav.getByText('CV').press('Enter')
  await expect(current).toHaveText('CV')
  await glass.evaluate((el) => {
    el.getAnimations()[0].currentTime = 0
  })
  const resumed = await bounds()
  expect(Math.abs(resumed.x - moving.x)).toBeLessThan(1)
  expect(Math.abs(resumed.width - moving.width)).toBeLessThan(1)
  await glass.evaluate((el) => el.getAnimations()[0].finish())
  const cv = await bounds()
  await page.goBack()
  await expect(current).toHaveText('About')
  const back = await bounds()
  expect(back.x).toBeLessThan(cv.x)
  expect(back.x).toBeGreaterThan(about.x)
})

test('About keeps the portrait in the page and the five links centred', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await start(page)
  const nav = page.getByRole('navigation', { name: 'Main' })
  const links = nav.getByRole('link')
  await expect(links).toHaveText(['Home', 'About', 'Work', 'Lately', 'CV'])
  await expect(nav.locator('img')).toHaveCount(0)
  await nav.getByRole('link', { name: 'About' }).click()
  await expect(nav.locator('[aria-current="page"]')).toHaveText('About')
  expect(
    await nav.evaluate((row) =>
      row
        .getAnimations({ subtree: true })
        .some((a) => a.id === 'lakeshore-nav'),
    ),
  ).toBe(false)
  const portrait = page.getByRole('img', { name: 'Portrait of Stephen Joly' })
  await expect(portrait).toBeVisible()
  await portrait.evaluate((img: HTMLImageElement) => img.decode())
  for (const width of [1360, 901, 501, 390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    const box = await nav.boundingBox()
    if (!box) throw Error('Missing navigation')
    const contentWidth = await page.evaluate(() => document.body.clientWidth)
    expect(Math.abs(box.x + box.width / 2 - contentWidth / 2)).toBeLessThan(1)
    for (const link of await links.all()) await expect(link).toBeInViewport()
  }
  await page.locator('summary[aria-label="Choose lighting"]').click()
  await page.getByRole('button', { name: 'Night', exact: true }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: /Off the clock/ }).click()
  await expect(
    page.getByRole('dialog', { name: 'Off the clock' }),
  ).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('link', { name: 'View my CV' }).click()
  await expect(nav.locator('[aria-current="page"]')).toHaveText('CV')
  await expect(page.locator('.lake')).toHaveAttribute('data-light', 'night')
})

test('The featured Work stories keep the Lakeshore navigation and lighting', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await start(page)
  const nav = page.getByRole('navigation', { name: 'Main' })
  const current = nav.locator('[aria-current="page"]')
  const base = '/lakeshore/work/'
  const openStudy = async (slug: string) => {
    await expect(page).toHaveURL(new RegExp(base + slug + '$'))
    await expect(current).toHaveText('Work')
    await expect(page.locator('.lake')).toHaveAttribute('data-light', 'night')
    await expect(page.locator('meta[name=robots]')).toHaveAttribute(
      'content',
      /noindex/,
    )
    await expect(page.locator('article h1')).toBeInViewport()
    await expectNoHorizontalScroll(page)
  }
  await page.getByRole('button', { name: 'Night', exact: true }).click()
  await page
    .getByRole('link', { name: /Matching jobs across employers/ })
    .click()
  await openStudy('job-architecture-total-rewards')
  await expect(page.locator('.studyText')).toContainText(
    '18 collective agreements',
  )
  await expect(page.locator('.studyNote')).toContainText('projected')
  await page.getByRole('link', { name: /Read next/ }).click()
  await openStudy('crm-reporting-automation')
  const runs = page.getByRole('slider', { name: /Report runs/ })
  await expect(page.locator('.timeStudy dd')).toHaveText(['2 hours', '15 sec'])
  await runs.press('ArrowRight')
  await expect(page.locator('.timeStudy dd')).toHaveText(['4 hours', '30 sec'])
  await runs.press('End')
  await expect(page.locator('.timeStudy dd')).toHaveText([
    '104 hours',
    '13 min',
  ])
  await page.getByRole('link', { name: /Read next/ }).click()
  await openStudy('jolify-for-powerpoint')
  await page.getByRole('button', { name: 'Align and distribute' }).click()
  await expect(page.locator('.slideDemo [role="status"]')).toContainText(
    'evenly spaced',
  )
  await page.getByRole('button', { name: 'Reset slide' }).click()
  await expect(page.locator('.slideDemo [role="status"]')).toContainText(
    'uneven',
  )
  await page.getByRole('link', { name: /Read next/ }).click()
  await openStudy('social-knowledge')
  await expect(
    page.getByRole('link', { name: /View on GitHub/ }),
  ).toHaveAttribute('href', 'https://github.com/stephenjoly/social-knowledge')
  for (const slug of ['traefik-rules-manager', 'market-call-summaries']) {
    await page.getByRole('link', { name: /Read next/ }).click()
    await openStudy(slug)
    await expect(page.locator('figure.archiveFigure a')).toHaveAttribute(
      'href',
      /\.png$/,
    )
  }
  await expect(page.locator('.studyRail')).toContainText('In progress')
  await expect(page.locator('.studyText a.pill')).toHaveCount(0)
  await page.getByRole('link', { name: /Read next/ }).click()
  await openStudy('airport-workforce-readiness')
  await expect(page.locator('.studySteps li')).toHaveCount(3)
  await nav.getByText('Lately').click()
  await expect(page.locator('.practice a')).toHaveCount(2)
  await expect(page.locator('.practice a').first()).toHaveAttribute(
    'href',
    base + 'job-architecture-total-rewards',
  )
  await expect(page.locator('.practice a').last()).toHaveAttribute(
    'href',
    base + 'social-knowledge',
  )
})

test('The Work index keeps its filters and position in the catalogue on Back', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/lakeshore/work')
  await page.getByRole('button', { name: /Consulting/ }).click()
  await expect(page.locator('.projectGrid a')).toHaveCount(3)
  await page.getByRole('link', { name: /Index \(29\)/ }).click()
  const expand = page.getByRole('button', { name: /Show all 29/ })
  await expand.click()
  const links = page.locator('.projectRow a')
  await expect(links.nth(8)).toBeFocused()
  const hrefs = await links.evaluateAll((nodes) =>
    nodes.map((n) => n.getAttribute('href')),
  )
  expect(new Set(hrefs).size).toBe(29)
  expect(
    hrefs.every((value) => value?.startsWith('/lakeshore/work/')),
  ).toBeTruthy()
  const search = page.getByRole('searchbox')
  const topics = page.getByRole('combobox', { name: 'Filter by topic' })
  await page
    .getByRole('button', { name: 'Filter by AI and analytics' })
    .first()
    .click()
  await expect(topics).toHaveValue('AI and analytics')
  await expect(links).toHaveCount(5)
  await topics.selectOption('Risk and operations')
  await search.fill('compliance transformation')
  await expect(links).toHaveCount(1)
  await links.first().click()
  await expect(page.locator('article h1')).toHaveText(
    'Global compliance transformation',
  )
  await expect(page.locator('article')).toContainText('393')
  await page.goBack()
  await expect(search).toHaveValue('compliance transformation')
  await expect(topics).toHaveValue('Risk and operations')
  await expect(
    page.getByRole('button', { name: /Consulting/ }),
  ).toHaveAttribute('aria-pressed', 'true')
  await search.clear()
  await topics.selectOption('')
  await expand.click()
  await expect(links).toHaveCount(29)
  await search.fill('no-such-project')
  await expect(page.locator('#index')).toContainText('No projects matched')
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(topics).toBeFocused()
  await expect(search).toBeInViewport()
  await expect(page.locator('#index [role=status]')).toContainText(
    '38 projects',
  )
  await search.fill('Social Knowledge')
  await expect(links).toHaveAttribute(
    'href',
    '/lakeshore/work/social-knowledge',
  )
})

test('The Work index and Back to top work repeatedly on the same page', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/lakeshore/work')
  const work = page.getByRole('navigation', { name: 'Main' }).getByText('Work')
  for (const kind of ['Consulting', 'Software']) {
    await page.getByRole('button', { name: new RegExp('^' + kind) }).click()
    await page.locator('.workIntro a').click()
    await expect(page.getByRole('searchbox')).toBeInViewport()
    await work.click()
    await expect(page.locator('h1')).toBeInViewport()
  }
  for (let i = 0; i < 2; i++) {
    await page.getByRole('link', { name: 'Back to top' }).click()
    await expect(page.locator('h1')).toBeInViewport()
  }
})

test('The main routes fit a phone and preserve the selected lighting', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 })
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await start(page)
  const nav = page.getByRole('navigation', { name: 'Main' })
  await expectNoHorizontalScroll(page)
  await page.getByRole('button', { name: 'Noon' }).click()
  await nav.getByText('Work').click()
  await expect(page.locator('.projectGrid a')).toHaveCount(7)
  await page.getByRole('button', { name: /Software/ }).click()
  await expect(page.locator('.projectGrid a')).toHaveCount(4)
  await expect(
    page.locator('.projectRow a[href^="/lakeshore/work/"]'),
  ).toHaveCount(9)
  await expectNoHorizontalScroll(page)
  await page.getByRole('searchbox').fill('Social Knowledge')
  await expect(page.locator('.projectRow')).toHaveCount(1)
  await page.getByRole('button', { name: /Consulting/ }).click()
  await expect(page.locator('.projectGrid a')).toHaveCount(3)
  await expectNoHorizontalScroll(page)
  await nav.getByText('Lately').click()
  await page.getByRole('button', { name: '7 days' }).click()
  await page.getByRole('button', { name: /GitHub contributions/ }).click()
  await expect(page.locator('figcaption')).toContainText('GitHub contributions')
  await expect(page.locator('figure .column')).toHaveCount(7)
  await expectNoHorizontalScroll(page)
  await nav.getByText('CV').click()
  await expect(page.locator('#dayforce-discover')).toContainText('145')
  await expect(page.locator('#education')).toBeAttached()
  await expect(page.locator('.lake')).toHaveAttribute('data-light', 'daylight')
  await expectNoHorizontalScroll(page)
  await nav.getByText('Home').click()
  await expect(
    page.getByRole('link', { name: /redacted résumé/ }),
  ).toHaveAttribute('download', '')
  await expect(page.locator('meta[name=robots]')).toHaveAttribute(
    'content',
    /noindex/,
  )
  await page.goto('/')
  await expect(page.locator('.lake')).toHaveCount(0)
  await expect(page.getByRole('main')).toBeVisible()
  expect(errors).toEqual([])
})

test('the Toronto clock stays in sync at noon and across both edges of daylight', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await start(page, '2026-12-15T17:00:00Z')
  const c = page.locator('canvas.waterfront')
  await expect(c).toHaveAttribute('data-sun-x', '720.00')
  await page.locator('.solar > button').click()
  const slider = page.getByRole('slider')
  for (const [before, after] of [
    [541, 542],
    [923, 924],
  ]) {
    const read = async (minute: number) => {
      await slider.fill(String(minute))
      return c.evaluate((el: HTMLCanvasElement) => ({
        mix: Number(el.dataset.daylight),
        tone: getComputedStyle(el).getPropertyValue('--skySeam'),
        angle: Number(el.dataset.solarAltitude),
      }))
    }
    const a = await read(before),
      b = await read(after)
    expect((a.angle - 10) * (b.angle - 10)).toBeLessThanOrEqual(0)
    expect(a.mix).toBeGreaterThan(0.5)
    expect(a.mix).toBeLessThan(0.75)
    expect(Math.abs(a.mix - b.mix)).toBeLessThan(0.02)
    expect(parseInt(a.tone.slice(1, 3), 16)).toBeGreaterThan(210)
  }
  await page.locator('.sunPanel').getByRole('button', { name: /Noon/ }).click()
  await expect(slider).toHaveValue('720')
  await expect(c).toHaveAttribute('data-sun-x', '720.00')
  await page.locator('.sunPanel').getByRole('button', { name: /Now/ }).click()
  await expect(c).toHaveAttribute('data-sun-x', '720.00')
})

test('Lately keeps the range, per-day readout, and model breakdown together', async ({
  page,
}) => {
  await page.goto('/lakeshore/lately')
  await expect(page.locator('.column')).toHaveCount(30)
  await expect(
    page.locator('.activityPage .headingLine small').first(),
  ).toContainText(/ – /)
  const chart = page.getByRole('slider', { name: 'Inspect tokens by date' })
  await chart.focus()
  await chart.press('Home')
  await expect(chart).toHaveValue('0')
  const first = await chart.getAttribute('aria-valuetext')
  await chart.press('ArrowRight')
  await expect(chart).not.toHaveAttribute('aria-valuetext', first!)
  await chart.press('Escape')
  await expect(page.locator('figcaption')).toContainText(/tokens$/)
  await page.getByRole('button', { name: '7 days' }).click()
  await expect(chart).toHaveAttribute('max', '6')
  await expect(page.locator('.column')).toHaveCount(7)
  await page.getByRole('button', { name: /Words dictated/ }).click()
  await expect(page.locator('figcaption')).toContainText(
    'Words dictated by day',
  )
  const family = page.locator('.models details').first()
  await family.locator('summary').click()
  await expect(family.locator('p').first()).toContainText(/tokens$/)
})

test.describe('Lately on touchscreens', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })
  test('A homepage metric opens its chart and a tap leaves the day selected', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await start(page)
    await page.getByRole('link', { name: /GitHub contributions/ }).tap()
    const chart = page.getByRole('slider', {
      name: 'Inspect contributions by date',
    })
    await expect(chart).toBeVisible()
    await page.getByRole('button', { name: '7 days' }).tap()
    await expect(chart).toHaveAttribute('max', '6')
    await page.reload()
    await expect(chart).toHaveAttribute('max', '6')
    await chart.scrollIntoViewIfNeeded()
    const bounds = await chart.boundingBox()
    if (!bounds) throw Error('Missing daily chart')
    await chart.tap({ position: { x: bounds.width / 2, y: bounds.height / 2 } })
    await expect(chart).toHaveValue('3')
    await expect(page.locator('.column[data-dim=true]')).toHaveCount(6)
    await page.locator('figcaption strong').tap()
    await expect(page.locator('.column[data-dim=true]')).toHaveCount(0)
  })
})

test('Writing and the CV keep the same navigation, lighting and downloads', async ({
  page,
}) => {
  await start(page)
  const story = page.locator('#writing a').last()
  await story.click()
  await expect(page.locator('.lakeArticle h1')).toContainText(
    'Caribbean Canada',
  )
  await expect(page.locator('.readingCopy img')).toHaveCount(7)
  await expect(page.locator('.lake')).toHaveAttribute('data-light', 'night')
  await page.getByRole('link', { name: /Writing & speaking/ }).click()
  await expect(story).toBeInViewport()
  await page.getByRole('link', { name: /Dayforce Discover/ }).click()
  await expect(page.locator('#dayforce-discover')).toBeInViewport()
  await expect(page.locator('.cvMore[href*="/articles/"]')).toHaveAttribute(
    'href',
    '/lakeshore/articles/caribbean-canada',
  )
  const pdf = page.waitForEvent('download')
  await page.getByRole('link', { name: /Résumé PDF/ }).click()
  expect((await pdf).suggestedFilename()).toMatch(/Resume\.pdf$/)
  await page
    .locator('.shoreNav')
    .getByRole('link', { name: 'Get in touch' })
    .click()
  await expect(page).toHaveURL(/\/lakeshore\/contact$/)
})

test('CV has a single introduction and its own navigation and talks', async ({
  page,
}) => {
  await page.goto('/lakeshore/cv')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Stephen Joly',
  )
  const index = page.getByRole('navigation', { name: 'On this page' })
  await expect(index.getByRole('link')).toHaveCount(9)
  await index.getByText('Writing & speaking').click()
  await expect(page.locator('#dayforce-discover')).toBeInViewport()
  await page.locator('.cvMore[href*="/articles/"]').click()
  await expect(page.locator('.lakeArticle')).toBeVisible()
  await page.goBack()
  await expect(page.locator('#dayforce-discover')).toBeInViewport()
  await page.setViewportSize({ width: 375, height: 812 })
  await page.locator('.cvContents summary').click()
  await index.getByText('Education').click()
  await expect(page.locator('#education h2')).toBeInViewport()
  await expect(page.locator('.cvContents summary')).toContainText('Education')
  await expect(page.getByRole('link', { name: 'Résumé PDF' })).toHaveAttribute(
    'download',
    '',
  )
})

test('Get in touch stays in Lakeshore and preserves the draft on delivery errors', async ({
  page,
}) => {
  let requests = 0
  await page.route('**/api/contact', async (route) => {
    requests++
    expect(route.request().method()).toBe('POST')
    expect(route.request().postDataJSON()).toMatchObject({
      name: 'Visitor',
      email: 'hello@example.com',
      message: 'A question about the portfolio.',
    })
    await route.fulfill(
      requests === 1
        ? { status: 503, json: { ok: false, error: 'Please retry.' } }
        : {
            status: 200,
            json: { ok: true, deliveredAt: '2026-12-15T17:00:00Z' },
          },
    )
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await start(page)
  await page.getByRole('link', { name: 'Get in touch' }).click()
  await expect(page).toHaveURL(/\/lakeshore\/contact$/)
  await expect(page.locator('.reachTime')).toContainText('10:38 PM')
  await expect(page.locator('canvas.waterfront')).toHaveAttribute(
    'data-light',
    'night',
  )
  const submit = page.getByRole('button', { name: /Send message/ })
  await submit.click()
  await expect(page.getByLabel('Name', { exact: true })).toBeFocused()
  expect(requests).toBe(0)
  await page.getByLabel('Name', { exact: true }).fill('Visitor')
  await page.getByLabel('Email', { exact: true }).fill('hello@example.com')
  const message = page.getByLabel('Message', { exact: true })
  await message.fill('A question about the portfolio.')
  await submit.click()
  await expect(page.getByText('Please retry.')).toBeVisible()
  await expect(message).toHaveValue('A question about the portfolio.')
  await submit.click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Thanks, Visitor',
  )
  await page.getByRole('button', { name: 'Send another message' }).click()
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('')
  expect(requests).toBe(2)
  await page.goto('/contact')
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Let’s start a conversation.',
  )
  await expect(page.locator('.lake')).toHaveCount(0)
})

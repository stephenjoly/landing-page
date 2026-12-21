import { horizon, minute, nightLevel, solarRoute } from './solar'

// The four picker labels are independent of the continuous light level.
// At the upper-limb horizon use the golden scene. By -12° the sky is dark.
export function twilightDepth(altitude) {
  return Math.max(0, Math.min(1, (horizon - altitude) / (horizon - nightLevel)))
}

const blend = (from, to, t) =>
  from.map((v, i) => Math.round(v + (to[i] - v) * t))
const rgb = (hex) => {
  const raw = hex.slice(1)
  const digits = raw.length <= 4 ? raw.replace(/./g, (c) => c + c) : raw
  return digits.match(/../g).map((c) => parseInt(c, 16))
}
const hex = (bytes) =>
  '#' + bytes.map((v) => v.toString(16).padStart(2, '0')).join('')

// The last western glow outlives the overhead light. Two intermediate
// colours avoid the muddy grey of mixing orange straight into navy.
const stops = {
  skyCrown: ['#989ed3', '#1c356d'],
  skyMiddle: ['#eabbb7', '#334881'],
  skySeam: ['#f49e87', '#595a94'],
  skyBlush: ['#ff8954', '#b06677'],
  skyHorizon: ['#ffc079', '#ff965d'],
  linen: ['#e0c1c2', '#293755'],
  mist: ['#f4cac4', '#384971'],
  skyLight: ['#e5c4bc', '#39466e'],
}
const fields = Object.keys(stops)
const inks = ['nib', 'peat', 'harbour', 'secondaryInk', 'aquaInk']
const foreground = ['#100f22', '#ffffff']
const details = [
  'white',
  'lakeGlass',
  'lakePaper',
  'lakeGlaze',
  'lakeRim',
  'lakeEdge',
  'lakeDepth',
  'film',
  'smalt',
  'softShadow',
  'faintRule',
  'line',
  'cityHull',
  'citySail',
  'cityPlate',
  'cityEdge',
  'cityInk',
  'cityFace',
  'cityGlass',
  'cityTeal',
  'cityGold',
  'cityWhite',
]

/** Prepare the control points once. Palette inputs are CSS hex colours. */
export function twilightRamp(warm, night, morning = false) {
  const detailsRGB = details.map((key) => {
    const from = rgb(warm[key])
    const to = rgb(night[key])
    if (from.length < to.length) from.push(255)
    if (to.length < from.length) to.push(255)
    return [key, from, to]
  })
  detailsRGB.push(
    ['cloud', rgb(warm.cityFace), rgb(night.cityEdge)],
    ['texture', rgb(warm.cityPlate), rgb(night.cityTeal)],
  )
  const tints = morning
    ? {
        ...stops,
        skyCrown: ['#869bd9', '#1b3569'],
        skyMiddle: ['#c7bee3', '#344880'],
        skySeam: ['#efbace', '#61598d'],
        skyBlush: ['#ff9eba', '#ac6f9b'],
        skyHorizon: ['#ffdbc8', '#fa90a1'],
        linen: ['#dccce2', '#2b3457'],
        mist: ['#eee0ef', '#414c74'],
      }
    : stops
  const keys = [...fields, ...inks]
  const colours = Object.fromEntries(
    keys.map((key) => [
      key,
      [rgb(warm[key]), ...(tints[key] ?? foreground).map(rgb), rgb(night[key])],
    ]),
  )
  return (depth) => {
    const dark = depth >= 0.46
    const values = {}
    for (const [key, from, to] of detailsRGB)
      values[key] = hex(blend(from, to, depth))
    for (const key of keys) {
      const [start, early, late, end] = colours[key]
      // Switch ink polarity against the mid-tone sky. Blending the text
      // through grey would make the headings disappear at the crossover.
      if (inks.includes(key)) {
        values[key] = hex(
          dark
            ? blend(late, end, (depth - 0.46) / 0.54)
            : blend(start, early, depth / 0.46),
        )
      } else {
        values[key] = hex(
          depth < 0.26
            ? blend(start, early, depth / 0.26)
            : depth < 0.63
              ? blend(early, late, (depth - 0.26) / 0.37)
              : blend(late, end, (depth - 0.63) / 0.37),
        )
      }
    }
    return values
  }
}

export const paletteKeys = [
  ...fields,
  ...inks,
  ...details,
  'cityGlow',
  'cityRed',
  'cityOrb',
  'citySun',
  'lakeNear',
  'lakeFar',
  'dawnChip',
]

function daylightRamp(warm, noon) {
  const pairs = paletteKeys.map((key) => [key, rgb(warm[key]), rgb(noon[key])])
  return (amount) =>
    Object.fromEntries(
      pairs.map(([key, from, to]) => [key, hex(blend(from, to, amount))]),
    )
}

// One animation owns both the sun and the colours. Direct manipulation
// bypasses the animation, as do normal ticks and reduced motion.
export function createTwilight(palettes, paint) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const night = palettes[3],
    noon = palettes[1]
  const dusk = palettes
    .slice(0, 3)
    .map((p, i) => twilightRamp(p, night, i === 0))
  const day = palettes.slice(0, 3).map((p) => daylightRamp(p, noon))
  let current = null,
    target = null,
    marker = null,
    animation = 0
  function show(p, bounds, edge = 0) {
    current = p
    marker?.(p, edge)
    const depth = twilightDepth(p.altitude)
    const side = p.t < bounds.noon ? 0 : 2
    const u = Math.max(0, Math.min(1, (p.altitude - horizon) / (18 - horizon)))
    const daylight = u * u * (3 - 2 * u)
    if (
      depth >= 1 - 1e-6 ||
      daylight === 1 ||
      (depth < 1e-6 && daylight < 1e-6)
    ) {
      paint(depth > 0.99 ? 3 : daylight === 1 ? 1 : side, p, null)
      return
    }
    const warm = palettes[side]
    const colours = depth > 0 ? dusk[side](depth) : day[side](daylight)
    paint(side, p, { depth, daylight, warm, night, noon, colours })
  }
  /** @param {import('./solar').SolarDay} bounds @param {import('./solar').Sun} sun */
  function update(bounds, sun, animate = true, live = false) {
    // A background clock tick during a glide should only refine its landing.
    const moving = animate && !reduced.matches && !document.hidden
    const ticking = animation && Math.abs(sun.t - target.t) < minute / 2
    target = sun
    if (moving && ticking) return
    cancelAnimationFrame(animation)
    animation = 0
    if (
      !moving ||
      !current ||
      current.t < bounds.begin ||
      current.t >= bounds.end
    ) {
      show(sun, bounds)
      return
    }
    const route = solarRoute(bounds, current, sun, live)
    if (Math.abs(route.elapsed) < minute / 2) {
      show(sun, bounds)
      return
    }
    // During a midnight crossing, hand the cursor off between the two
    // edges. Keep both ends of a short trip at full opacity.
    const edge = route.wrap
      ? Math.min(
          40 * minute,
          Math.abs(route.elapsed) * 0.16,
          Math.min(current.t, sun.t) - bounds.begin,
          bounds.end - Math.max(current.t, sun.t),
        )
      : 0
    const start = performance.now()
    function step(now) {
      const u = Math.max(0, (now - start) / route.duration)
      if (u >= 1 || reduced.matches || document.hidden) {
        animation = 0
        show(target, bounds)
        return
      }
      show(route.at(u), bounds, edge)
      animation = requestAnimationFrame(step)
    }
    animation = requestAnimationFrame(step)
  }
  // The chart can open midway through a transition. Replay the painted
  // position immediately, then let the same animation drive both surfaces.
  function follow(draw) {
    marker = draw
    if (current) draw(current, 0)
    return () => {
      marker = null
    }
  }
  return { update, follow, destroy: () => cancelAnimationFrame(animation) }
}

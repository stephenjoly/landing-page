// The four picker labels are independent of the continuous light level.
// At the upper-limb horizon use the golden scene. By -12° the sky is dark.
export function twilightDepth(altitude) {
  return Math.max(0, Math.min(1, (-0.833 - altitude) / (12 - 0.833)))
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
export function twilightRamp(warm, night) {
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
  const keys = [...fields, ...inks]
  const colours = Object.fromEntries(
    keys.map((key) => [
      key,
      [rgb(warm[key]), ...(stops[key] ?? foreground).map(rgb), rgb(night[key])],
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

// A single clock paints the page and waterfront. Scrubbing is direct.
// A preset change starts at the last painted colour, even on a reversal.
export function createTwilight(palettes, paint) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const ramps = palettes.slice(0, 3).map((p) => twilightRamp(p, palettes[3]))
  let depth = null,
    base = 2,
    animation = 0,
    previous = null
  function update(index, sun, animate = true) {
    cancelAnimationFrame(animation)
    const target = sun ? twilightDepth(sun.altitude) : index === 3 ? 1 : 0
    const origin = depth
    if (target < 1) base = sun && target > 0 ? (sun.east > 0 ? 0 : 2) : index
    const source = target === 1 ? previous : sun
    if (target < 1) previous = sun
    function show(value) {
      depth = value
      const mixed = value > 0 && value < 1
      paint(
        value === 1 ? 3 : base,
        value === 1 ? sun : source,
        mixed
          ? {
              depth: value,
              colours: ramps[base](value),
              warm: palettes[base],
              night: palettes[3],
            }
          : null,
      )
    }
    if (
      origin == null ||
      !animate ||
      reduced.matches ||
      document.hidden ||
      Math.abs(target - origin) < 0.035
    ) {
      show(target)
      return
    }
    const start = performance.now()
    const duration = 1450 * Math.sqrt(Math.abs(target - origin))
    function step(now) {
      const u = Math.max(0, (now - start) / duration)
      if (u >= 1 || reduced.matches || document.hidden) {
        show(target)
        return
      }
      show(origin + (target - origin) * u * u * (3 - 2 * u))
      animation = requestAnimationFrame(step)
    }
    animation = requestAnimationFrame(step)
  }
  return { update, destroy: () => cancelAnimationFrame(animation) }
}

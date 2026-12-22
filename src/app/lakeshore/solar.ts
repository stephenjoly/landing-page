// UTC drives the sun. Toronto civil time is only used to find the day's
// boundaries, display clock labels and centre the illustrative noon preset.
export const zone = 'America/Toronto'
export const lights = ['sunrise', 'daylight', 'sunset', 'night'] as const
export type Light = (typeof lights)[number]
export type Choice = Light | 'auto'
export type Sun = {
  t: number
  altitude: number
  bearing: number
  east: number
  phase: Light
  arc?: number
  moonArc?: number
  daylightProgress?: number
}
export const hourMs = 3_600_000
export const minute = 60_000
export const time = new Intl.DateTimeFormat('en-US', {
  timeZone: zone,
  hour: 'numeric',
  minute: '2-digit',
})
export const dateLabel = new Intl.DateTimeFormat('en-CA', {
  timeZone: zone,
  weekday: 'short',
  month: 'short',
  day: 'numeric',
})
const civil = new Intl.DateTimeFormat('en-CA', {
  timeZone: zone,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
})
function parts(t: number) {
  return Object.fromEntries(
    civil
      .formatToParts(t)
      .filter((i) => i.type !== 'literal')
      .map((i) => [i.type, Number(i.value)]),
  ) as Record<string, number>
}

// Approximate equatorial coordinates and horizon conversion.
// https://aa.usno.navy.mil/faq/sun_approx and https://aa.usno.navy.mil/faq/alt_az
export function solar(t: number): Sun {
  const rad = Math.PI / 180
  const days = t / 86400000 - 10957.5 // days since J2000 noon
  const latitude = 43.65 * rad
  const anomaly = (357.529 + 0.98560028 * days) * rad
  const longitude =
    (280.459 +
      0.98564736 * days +
      1.915 * Math.sin(anomaly) +
      0.02 * Math.sin(2 * anomaly)) *
    rad
  const tilt = (23.439 - 0.00000036 * days) * rad
  const rightAscension = Math.atan2(
    Math.cos(tilt) * Math.sin(longitude),
    Math.cos(longitude),
  )
  const declination = Math.asin(Math.sin(tilt) * Math.sin(longitude))
  const hour =
    (280.460618 + 360.985647366 * days - 79.38) * rad - rightAscension
  const altitude =
    Math.asin(
      Math.sin(latitude) * Math.sin(declination) +
        Math.cos(latitude) * Math.cos(declination) * Math.cos(hour),
    ) / rad
  const east = -Math.cos(declination) * Math.sin(hour)
  const north =
    Math.cos(latitude) * Math.sin(declination) -
    Math.sin(latitude) * Math.cos(declination) * Math.cos(hour)
  const bearing = Math.atan2(east, north) / rad
  const phase =
    altitude < -6
      ? 'night'
      : altitude >= 10
        ? 'daylight'
        : east > 0
          ? 'sunrise'
          : 'sunset'
  return { t, altitude, bearing, east, phase }
}

export const horizon = -0.833
export const nightLevel = -12
function crossing(a: number, b: number, rising: boolean, threshold = horizon) {
  // Bisect on the upper limb crossing the horizon, including mean refraction.
  for (let i = 0; i < 22; i++) {
    const m = (a + b) / 2
    if (solar(m).altitude < threshold === rising) a = m
    else b = m
  }
  return (a + b) / 2
}

export function torontoDay(t: number) {
  const { year, month, day } = parts(t)
  // Toronto midnight is 04:00 or 05:00 UTC. Resolve each boundary on
  // its own so both repeated hours are selectable on the fall transition.
  function startAt(i: number) {
    const four = Date.UTC(year, month - 1, day + i, 4)
    return parts(four).hour === 0 ? four : four + hourMs
  }
  const begin = startAt(0),
    end = startAt(1),
    span = end - begin
  const noon = end - 12 * hourMs
  return {
    begin,
    end,
    noon,
    span,
    firstLight: crossing(begin, noon, true, nightLevel),
    dark: crossing(noon, end, false, nightLevel),
    rise: crossing(begin, noon, true),
    set: crossing(noon, end, false),
  }
}
export type SolarDay = ReturnType<typeof torontoDay>

// In June it can still be twilight at 10 pm. Wait for the first full
// night minute so returning to the dial cannot change the scene.
export function presetSun(day: SolarDay, choice: Light) {
  const t = {
    sunrise: day.rise,
    daylight: day.noon,
    sunset: day.set,
    night: Math.max(
      day.end - 2 * hourMs,
      Math.ceil(day.dark / minute) * minute,
    ),
  }[choice]
  return previewSun(day, (t - day.begin) / minute)
}

export function previewSun(day: SolarDay, offset: number): Sun {
  const { begin, span, rise, set } = day
  let t =
    begin +
    Math.max(0, Math.min(span / minute - 1, Math.round(offset))) * minute
  if (Math.abs(t - rise) < minute / 2) t = rise
  if (Math.abs(t - set) < minute / 2) t = set
  return sceneSun(day, t)
}

// The panorama folds the whole visible day into the same arc in Live,
// on the dial and on preset changes. Compass readings remain astronomical.
export function sceneSun(day: SolarDay, t: number) {
  const { begin, rise, noon, set, end } = day
  const arc = (noon - t) / (t < noon ? noon - rise : set - noon)
  // The illustrated crescent rises opposite the setting sun. Both sides
  // of local midnight meet at zero, including on 23- and 25-hour days.
  const moonArc =
    t >= set
      ? (end - t) / (end - set)
      : t <= rise
        ? (begin - t) / (rise - begin)
        : 0
  return {
    ...solar(t),
    arc: Math.max(-1, Math.min(1, arc)),
    moonArc,
    daylightProgress: (t - rise) / (set - rise),
  }
}
// Start the dark hours at twilight's speed, then accelerate through the
// longer stretch to midnight. Linear interpolation here made the moon
// suddenly move five times faster at the end of a winter twilight.
function nightElapsed(u: number, twilight: number, span: number) {
  return u * (twilight + u * (span - twilight))
}

// Invert nightElapsed so an interrupted glide can resume from any instant.
function nightProgress(elapsed: number, twilight: number, span: number) {
  return (
    (2 * elapsed) /
    (twilight + Math.sqrt(twilight ** 2 + 4 * (span - twilight) * elapsed))
  )
}

// Each twilight gets as much animation time as half of daylight.
// Keep the dark hours on the same track so the moon can keep moving.
// -3 and +3 are midnight, ±2 are blue hour's outer limits, ±1 the horizons.
export function scenePosition(day: SolarDay, p: Sun) {
  const { begin, firstLight, rise, set, dark, end } = day
  if (p.t < firstLight)
    return (
      -2 -
      nightProgress(firstLight - p.t, rise - firstLight, firstLight - begin)
    )
  if (p.t < rise) return -1 - (rise - p.t) / (rise - firstLight)
  if (p.t > dark) return 2 + nightProgress(p.t - dark, dark - set, end - dark)
  if (p.t > set) return 1 + (p.t - set) / (dark - set)
  return -(p.arc ?? 0)
}

export function atPosition(day: SolarDay, value: number) {
  const { begin, firstLight, rise, noon, set, dark, end } = day
  if (value < -2)
    return sceneSun(
      day,
      firstLight -
        nightElapsed(-value - 2, rise - firstLight, firstLight - begin),
    )
  if (value > 2)
    return sceneSun(day, dark + nightElapsed(value - 2, dark - set, end - dark))
  const t =
    value < -1
      ? rise + (value + 1) * (rise - firstLight)
      : value > 1
        ? set + (value - 1) * (dark - set)
        : noon + value * (value < 0 ? noon - rise : set - noon)
  return sceneSun(day, t)
}

function ease(u: number) {
  return u * u * (3 - 2 * u)
}

// Give a long return through sunrise or sunset time to show the colours.
// Smooth the change in speed on either side of the horizon. The dial and
// the city still use the same instant throughout the journey.
function dialTime(day: SolarDay, t: number) {
  function twilight(a: number, b: number) {
    const u = (t - a) / (b - a)
    return ease(Math.min(1, Math.max(0, (u + 0.5) / 2)))
  }
  return (
    t +
    2 *
      hourMs *
      (twilight(day.firstLight, day.rise) + twilight(day.set, day.dark))
  )
}

function fromDialTime(day: SolarDay, value: number) {
  let lo = day.begin,
    hi = day.end
  // Invert the monotonic scale to within one millisecond.
  while (hi - lo > 1) {
    const mid = (lo + hi) / 2
    if (dialTime(day, mid) < value) lo = mid
    else hi = mid
  }
  return Math.round((lo + hi) / 2)
}

// Pick the direction in elapsed Toronto time. The illustrated arc stretches
// both twilights, so it can't tell us which way around the dial is shorter.
export function solarRoute(day: SolarDay, from: Sun, to: Sun, live: boolean) {
  const { begin, end, span } = day
  const delta = to.t - from.t
  const wrap = Math.abs(delta) > span / 2 ? -Math.sign(delta) : 0
  const elapsed = delta + wrap * span
  const first = live ? begin : -3
  const last = live ? dialTime(day, end) : 3
  const start = live ? dialTime(day, from.t) : scenePosition(day, from)
  const goal = live ? dialTime(day, to.t) : scenePosition(day, to)
  const distance = goal - start + wrap * (last - first)
  const duration = live
    ? 300 + 1100 * Math.sqrt(Math.abs(distance) / (span / 2))
    : Math.min(2400, 1750 * Math.sqrt(Math.abs(distance)))

  function at(u: number) {
    if (u <= 0) return from
    if (u >= 1) return to
    let p = start + ease(u) * distance
    if (p < first) p += last - first
    if (p >= last) p -= last - first
    return live ? sceneSun(day, fromDialTime(day, p)) : atPosition(day, p)
  }
  return { elapsed, duration, at, wrap }
}

export function compass(bearing: number) {
  return ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][
    Math.round((bearing + 360) / 45) % 8
  ]
}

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
function crossing(a: number, b: number, rising: boolean) {
  // Bisect on the upper limb crossing the horizon, including mean refraction.
  for (let i = 0; i < 22; i++) {
    const m = (a + b) / 2
    if (solar(m).altitude < horizon === rising) a = m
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
    rise: crossing(begin, noon, true),
    set: crossing(noon, end, false),
  }
}
export type SolarDay = ReturnType<typeof torontoDay>

// Fixed scenes use Toronto civil time. Night is 10 PM, after summer twilight.
export function presetSun(day: SolarDay, choice: Light) {
  const t = {
    sunrise: day.rise,
    daylight: day.noon,
    sunset: day.set,
    night: day.end - 2 * hourMs,
  }[choice]
  return previewSun(day, (t - day.begin) / minute)
}

export function previewSun(day: SolarDay, offset: number): Sun {
  const { begin, span, rise, set, noon } = day
  let t =
    begin +
    Math.max(0, Math.min(span / minute - 1, Math.round(offset))) * minute
  if (Math.abs(t - rise) < minute / 2) t = rise
  if (Math.abs(t - set) < minute / 2) t = set
  const arc = (noon - t) / (t < noon ? noon - rise : set - noon)
  return { ...solar(t), arc: Math.max(-1, Math.min(1, arc)) }
}
export function compass(bearing: number) {
  return ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][
    Math.round((bearing + 360) / 45) % 8
  ]
}

// Start and end are fractions of Toronto daylight. The outer 100 px on
// either side let the entire boat and wake clear the water before a reset.
const crossings = [
  {
    start: -0.035,
    end: 0.354,
    fromLeft: true,
    hull: 1,
    y: 248,
    seconds: 134,
    rest: 32,
  },
  {
    start: 0.65,
    end: 1.034,
    fromLeft: false,
    hull: 1,
    y: 248,
    seconds: 122,
    rest: 39,
  },
  {
    start: 0.35,
    end: 0.78,
    fromLeft: true,
    hull: 2,
    y: 262,
    seconds: 104,
    rest: 26,
  },
  {
    start: 0.23,
    end: 0.89,
    fromLeft: false,
    hull: 0,
    y: 281,
    seconds: 83,
    rest: 21,
  },
]

export function createFleet() {
  const trips = crossings.map((route) => ({
    ...route,
    anchor: 0.5,
    offset: 0,
    x: 0,
  }))
  const visible: typeof trips = []
  let lastDaylight: number | undefined
  return (daylight: number, elapsed = 0) => {
    // A scrub or preset glide already moves the boats. Only add sailing
    // time between animation ticks at the same position on the dial.
    if (elapsed > 0 && lastDaylight !== daylight) {
      lastDaylight = daylight
      elapsed = 0
    }
    visible.length = 0
    for (const trip of trips) {
      const progress = (daylight - trip.start) / (trip.end - trip.start)
      if (progress <= 0 || progress >= 1) {
        trip.offset = 0
        continue
      }
      // Keep the distance sailed while watching, but pin both ends of
      // the solar route to the shores when the dial moves either way.
      const weight =
        progress < trip.anchor
          ? progress / trip.anchor
          : (1 - progress) / (1 - trip.anchor)
      let along = progress + trip.offset * weight
      if (elapsed > 0) {
        along += elapsed / trip.seconds
        if (along >= 1) {
          // No new departures toward the close of a sailing window.
          along = progress < 0.8 ? -trip.rest / trip.seconds : 1
        }
        trip.anchor = progress
        trip.offset = along - progress
      }
      if (along <= 0 || along >= 1) continue
      trip.x = -100 + 1640 * (trip.fromLeft ? along : 1 - along)
      visible.push(trip)
    }
    return visible
  }
}

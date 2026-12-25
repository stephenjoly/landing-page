// Horizontal guides for a lift over the roofs, a harbour crossing, an
// outbound glide and a single banking turn. Endpoints outside the canvas
// are over open water. The other endpoints are behind the skyline.
const routes = [
  [628, 786, 1012, 1190],
  [-55, 172, 438, 815],
  [682, 794, 1260, 1495],
  [765, 1175, 1320, 915],
]

function visit(index: number, start: number) {
  // Local seed keeps the flock independent of skyline rendering and scrubs.
  let seed = 2957 + index * 79831
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const route = index === 0 ? 0 : 1 + Math.floor(random() * (routes.length - 1))
  const mirror = index > 0 && random() < 0.5
  const [a, b, c, d] = routes[route].map((x) => (mirror ? 1440 - x : x))
  const direction = mirror ? -1 : 1
  const count = index === 0 ? 6 : 2 + Math.floor(random() * 6)
  const duration = index === 0 ? 18 : 17 + random() * 8
  const height = index === 0 ? 58 : 47 + random() * 33
  const drift = random() * 70 - 35
  const birds = Array.from({ length: count }, (_, i) => {
    // Occasionally two followers peel away from the main group.
    const split = count >= 5 && i >= count - 2
    const bankBack = split && index === 0
    const delay = i * 0.88 + random() * 0.36
    const phase = random() * Math.PI * 2
    return {
      start: start + delay,
      duration: duration + random() * 1.4,
      a,
      b: b + drift,
      c: bankBack
        ? (i === 4 ? 1036 : 984) + drift
        : c + drift - (split ? 92 * direction : 0),
      d: bankBack ? (i === 4 ? 810 : 720) : d - (split ? 145 * direction : 0),
      high: height + 27 * (random() - 0.5) - (bankBack ? 11 : 0),
      phase,
      size: 3.7 + random() * 2,
      x: 0,
      y: 0,
      span: 0,
      bank: 0,
      lift: 0,
    }
  })
  const last = Math.max(...birds.map((bird) => bird.start + bird.duration))
  return { birds, next: last + (index === 0 ? 6 : 6 + 13 * random()) }
}

type Gull = ReturnType<typeof visit>['birds'][number]

function smooth(u: number) {
  const t = Math.max(0, Math.min(1, u))
  return t * t * (3 - 2 * t)
}

export function roosting(altitude: number, east: number) {
  return altitude <= (east > 0 ? -5 : 5)
}

// Reuse the current visit and its poses. Time advances only while the hero
// is in view. The opening composition is already partway into a flight.
export function createFlock() {
  let index = 0
  let group = visit(index, -10.8)
  const visible: Gull[] = []
  return (seconds: number, altitude: number, east: number) => {
    visible.length = 0
    while (seconds >= group.next) group = visit(++index, group.next)
    const dawn = east > 0
    if (roosting(altitude, east)) return visible
    for (const bird of group.birds) {
      const u = (seconds - bird.start) / bird.duration
      if (u < 0 || u > 1) continue
      const v = 1 - u
      const { a, b, c, d, high, phase } = bird
      const x = v ** 3 * a + 3 * v * v * u * b + 3 * v * u * u * c + u ** 3 * d
      const heading = v * v * (b - a) + 2 * v * u * (c - b) + u * u * (d - c)
      const climb = a < 0 || a > 1440 ? 25 : 240 - high
      const descent = d < 0 || d > 1440 ? 22 : 240 - high
      const breeze =
        9 * Math.sin(8 * u + phase * 0.42) +
        2.5 * Math.sin(1.1 * seconds + phase)
      const y = high + climb * v ** 4 + descent * u ** 4 + breeze

      // Return in small waves before the sun reaches the horizon. Reversing
      // the dial retraces the descent, including the stagger between birds.
      const home = dawn
        ? smooth((-altitude - 1 + 0.4 * Math.sin(phase)) / 3.5)
        : smooth((13 - altitude + 1.5 * Math.sin(phase)) / 6.5)
      const turn = Math.tanh(heading / 105)
      bird.x = x + turn * home * 94 * Math.sin(Math.PI * u)
      bird.y = y + (238 - y) * home ** 1.6
      if (bird.x < -10 || bird.x > 1450 || bird.y > 229) continue

      const depth = Math.sin(Math.PI * u)
      bird.span = bird.size * (0.66 + 0.38 * depth) * (1 - 0.38 * home)
      bird.bank =
        0.18 * Math.sin(8 * u + phase) +
        turn * (0.36 * (u - v) + 0.34 * home) +
        Math.sign(d - c) * (1 - turn * turn) * 0.32
      const beat = Math.max(0, Math.sin(1.46 * seconds + phase)) ** 4
      bird.lift =
        -0.29 +
        0.59 *
          (1 - home) *
          beat *
          Math.sin(seconds * (15 + bird.size / 2) + phase)
      visible.push(bird)
    }
    return visible
  }
}

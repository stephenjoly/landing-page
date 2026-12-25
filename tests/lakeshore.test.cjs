const { test } = require('node:test')
const assert = require('node:assert/strict')
const { createFlock } = require('../src/app/lakeshore/gulls.ts')
const { createFleet } = require('../src/app/lakeshore/sailboats.ts')
const {
  solar,
  torontoDay,
  sceneSun,
  atPosition,
  scenePosition,
  solarRoute,
  nightLevel,
  previewSun,
  presetSun,
  minute,
  hourMs,
  time,
  compass,
} = require('../src/app/lakeshore/solar.ts')

test('Toronto solar times agree with winter and summer almanac values within a minute', () => {
  for (const [day, rise, set, peak] of [
    ['2026-12-15', '12:44', '21:41', 23.06],
    ['2026-06-21', '09:36', '01:02', 69.78],
  ]) {
    const bounds = torontoDay(Date.parse(day + 'T16:00Z'))
    const expectedRise = Date.parse(day + 'T' + rise + 'Z')
    let expectedSet = Date.parse(day + 'T' + set + 'Z')
    if (expectedSet < expectedRise) expectedSet += 24 * hourMs
    assert.ok(Math.abs(bounds.rise - expectedRise) < minute)
    assert.ok(Math.abs(bounds.set - expectedSet) < minute)
    assert.equal(time.format(bounds.noon), '12:00 PM')
    const midday = solar((bounds.rise + bounds.set) / 2)
    assert.ok(Math.abs(midday.altitude - peak) < 0.1)
    assert.equal(compass(midday.bearing), 'S')
    assert.ok(solar(bounds.rise).bearing > 0)
    assert.ok(solar(bounds.set).bearing < 0)
    assert.equal(solar(bounds.begin).phase, 'night')
    assert.equal(solar(bounds.rise).phase, 'sunrise')
    assert.equal(solar(bounds.set).phase, 'sunset')
  }
})
test('The local day crosses UTC midnight and daylight saving without dropping a minute', () => {
  for (const [iso, hours] of [
    ['2026-03-08', 23],
    ['2026-11-01', 25],
    ['2026-07-01', 24],
  ]) {
    const day = torontoDay(Date.parse(iso + 'T15:00Z'))
    assert.equal(day.span, hours * hourMs)
    assert.equal(time.format(day.begin), '12:00 AM')
    assert.deepEqual(torontoDay(day.end - 1), day)
    assert.equal(time.format(previewSun(day, 2000).t), '11:59 PM')
    assert.equal(torontoDay(day.end).begin, day.end)
    assert.equal(previewSun(day, (day.noon - day.begin) / minute).arc, 0)
  }
})
test('The illustrative preview moves east to centre to west while live bearings stay astronomical', () => {
  const day = torontoDay(Date.parse('2026-06-21T16:00Z'))
  let previous = 1
  for (let offset = 0; offset < 1440; offset++) {
    const sun = previewSun(day, offset)
    assert.ok(Number.isFinite(sun.arc) && sun.arc <= previous && sun.arc >= -1)
    assert.equal(sun.bearing, solar(sun.t).bearing)
    previous = sun.arc
  }
  assert.equal(previous, -1)
  assert.equal(solar(day.noon).arc, undefined)
})

test('Presets follow the same clock and slider on every Toronto date in 2026', () => {
  for (let d = 0; d < 365; d++) {
    const day = torontoDay(Date.UTC(2026, 0, d + 1, 16))
    const dawn = presetSun(day, 'sunrise')
    const noon = presetSun(day, 'daylight')
    const dusk = presetSun(day, 'sunset')
    const night = presetSun(day, 'night')
    assert.deepEqual([dawn.arc, noon.arc, dusk.arc], [1, 0, -1])
    assert.equal(dawn.t, day.rise)
    assert.equal(dusk.t, day.set)
    assert.equal(time.format(noon.t), '12:00 PM')
    assert.ok(night.t >= day.end - 2 * hourMs)
    assert.ok(night.altitude <= nightLevel)
    if (night.t > day.end - 2 * hourMs)
      assert.ok(solar(night.t - minute).altitude > nightLevel)
    assert.equal(night.phase, 'night')
    for (const position of [dawn, noon, dusk, night]) {
      assert.deepEqual(
        previewSun(day, Math.round((position.t - day.begin) / minute)),
        position,
      )
    }
  }
})

test('Live, scrubbing and preset animation share a continuous path in all seasons', () => {
  for (const date of ['2026-12-21', '2026-03-08', '2026-06-21', '2026-11-01']) {
    const day = torontoDay(Date.parse(date + 'T16:00:00Z'))
    let previous = -3
    for (let t = day.begin; t < day.end; t += minute) {
      const live = sceneSun(day, t)
      const v = scenePosition(day, live)
      assert.ok(v >= previous && v - previous < 0.021)
      previous = v
      const preview = previewSun(day, (t - day.begin) / minute)
      assert.ok(Math.abs(live.arc - preview.arc) < 0.003)
      assert.ok(Math.abs(t - atPosition(day, v).t) < 0.01)
    }
    assert.equal(sceneSun(day, day.noon).arc, 0)
  }
})

test('Now and presets take the shortest route in elapsed Toronto time', () => {
  for (const date of ['2026-12-21', '2026-03-08', '2026-06-21', '2026-11-01']) {
    const day = torontoDay(Date.parse(date + 'T16:00:00Z'))
    const early = day.begin + 45 * minute
    const late = day.end - hourMs
    const daylight = day.set - day.rise
    for (const [from, to, expected] of [
      [late, early, 105 * minute],
      [early, late, -105 * minute],
      [early, day.begin + 12 * hourMs, 11.25 * hourMs],
      [
        day.rise,
        day.set,
        daylight > day.span / 2 ? daylight - day.span : daylight,
      ],
      [
        day.begin + 12 * hourMs,
        day.begin,
        day.span < 24 * hourMs ? day.span - 12 * hourMs : -12 * hourMs,
      ],
    ]) {
      for (const live of [false, true]) {
        const route = solarRoute(
          day,
          sceneSun(day, from),
          sceneSun(day, to),
          live,
        )
        assert.ok(Math.abs(route.elapsed - expected) < 0.01)
        let last = from
        let travel = 0
        for (let i = 1; i <= 100; i++) {
          const t = route.at(i / 100).t
          let step = t - last
          if (Math.abs(step) > day.span / 2) step -= Math.sign(step) * day.span
          assert.equal(Math.sign(step), Math.sign(expected))
          travel += step
          last = t
        }
        assert.ok(Math.abs(travel - expected) < 0.01)
      }
    }
  }
})

test('Now eases in and out and can reverse from the last painted frame', () => {
  const day = torontoDay(Date.parse('2026-11-01T06:30Z'))
  const start = previewSun(day, 90)
  const end = previewSun(day, 150)
  const path = solarRoute(day, start, end, true)
  assert.equal(path.elapsed, hourMs)
  assert.ok(path.at(0.1).t - start.t < 0.05 * hourMs)
  assert.equal(path.at(0.5).t, start.t + hourMs / 2)
  assert.ok(end.t - path.at(0.9).t < 0.05 * hourMs)
  const midpoint = path.at(0.4)
  const back = solarRoute(day, midpoint, start, true)
  assert.deepEqual(back.at(0), midpoint)
  assert.deepEqual(back.at(1), start)
  assert.ok(back.duration < path.duration)
})

test('Gulls split up, leave clear sky and return on a different path', () => {
  const flight = createFlock()
  const first = flight(0, 20, 1).map((b) => b.x)
  const later = flight(5, 20, 1).map((b) => b.x)
  assert.ok(
    Math.max(...later) - Math.min(...later) >
      Math.max(...first) - Math.min(...first),
  )
  for (let t = 13; t < 18; t++) assert.equal(flight(t, 20, 1).length, 0)
  const pair = flight(30, 20, 1)
  assert.equal(pair.length, 2)
  assert.ok(flight(40, 20, 1).every((b) => b.x > 1350))
  assert.equal(flight(45, 20, 1).length, 0)
  assert.ok(flight(54, 20, 1).some((b) => b.x < 200))
})

test('Gulls descend behind the roofs in daylight and emerge again at dawn', () => {
  const flight = createFlock()
  const altitude = (a) => flight(0, a, -1).map((b) => b.y)
  const high = altitude(20)
  const descending = altitude(10)
  assert.ok(descending.some((y, i) => y > high[i] + 40))
  assert.ok(descending.some((y, i) => y < high[i] + 20))
  assert.deepEqual(altitude(20), high)
  for (const date of ['2026-03-21', '2026-06-21', '2026-12-21']) {
    const day = torontoDay(Date.parse(date + 'T16:00:00Z'))
    const count = (t) => {
      const sun = sceneSun(day, t)
      return flight(0, sun.altitude, sun.east).length
    }
    assert.equal(count(day.firstLight), 0)
    assert.ok(count(day.rise) > 0)
    assert.ok(count(day.noon) > 0)
    assert.equal(count(day.set - 30 * minute), 0)
    assert.equal(count(day.set), 0)
    assert.equal(count(day.dark), 0)
  }
})

test('Sailings track Toronto daylight and clear the lake by civil dusk', () => {
  const fleet = createFleet()
  for (const date of ['2026-03-08', '2026-06-21', '2026-11-01', '2026-12-21']) {
    const day = torontoDay(Date.parse(date + 'T16:00:00Z'))
    const boats = (t) => fleet(sceneSun(day, t).daylightProgress)
    assert.equal(boats(day.firstLight).length, 0)
    assert.deepEqual(
      boats(day.rise).map((b) => b.fromLeft),
      [true],
    )
    assert.equal(boats(day.noon).length, 2)
    assert.deepEqual(
      boats(day.set).map((b) => b.fromLeft),
      [false],
    )
    assert.equal(boats(day.dark).length, 0)
    assert.equal(boats(day.end).length, 0)
  }
})

test('Scrubbing follows each boat from beyond one edge to beyond the other', () => {
  const fleet = createFleet()
  const tracks = new Map()
  for (let i = -50; i <= 1050; i++) {
    for (const { hull, fromLeft, x } of fleet(i / 1000, 0.05)) {
      const key = hull + ':' + fromLeft
      const distance = fromLeft ? x : 1440 - x
      if (tracks.has(key)) {
        const step = distance - tracks.get(key)
        assert.ok(step > 0 && step < 5)
      } else {
        assert.ok(distance < -90)
      }
      tracks.set(key, distance)
    }
  }
  assert.equal(tracks.size, 4)
  for (const distance of tracks.values()) assert.ok(distance > 1530)
})

test('A held dial allows crossings and quiet gaps without a mid-lake reset', () => {
  const fleet = createFleet()
  const position = (p, elapsed) => fleet(p, elapsed)[0]?.x
  const start = position(0.1)
  for (let i = 0; i < 100; i++) position(0.1, 0.1)
  const sailed = position(0.1)
  assert.ok(sailed > start + 100)
  assert.ok(position(0.15) > sailed)
  assert.equal(position(0.1), sailed)
  let last = sailed
  let gap = 0
  for (let i = 0; i < 1400; i++) {
    const x = position(0.1, 0.1)
    if (x === undefined) gap++
    if (x === undefined && last !== undefined) assert.ok(last > 1530)
    if (x !== undefined && last === undefined) assert.ok(x < -90)
    last = x
  }
  assert.ok(gap > 200 && last !== undefined)
  for (let i = 0; i < 1800; i++) position(1, 0.1)
  assert.equal(position(1), undefined)
})

test('The moon crosses midnight without a jump, including the two clock changes', () => {
  for (const date of ['2026-12-21', '2026-03-08', '2026-06-21', '2026-11-01']) {
    const day = torontoDay(Date.parse(date + 'T16:00:00Z'))
    const previous = torontoDay(day.begin - minute)
    assert.equal(sceneSun(previous, previous.set).moonArc, 1)
    assert.equal(sceneSun(day, day.rise).moonArc, -1)
    assert.equal(atPosition(previous, 3).moonArc, atPosition(day, -3).moonArc)
    let last = 1
    for (let t = previous.set + minute; t < day.rise; t += minute) {
      const { moonArc } = sceneSun(t < day.begin ? previous : day, t)
      assert.ok(moonArc < last && last - moonArc < 0.007)
      last = moonArc
    }
    assert.ok(last < -0.99)
  }
})

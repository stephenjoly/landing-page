const { test } = require('node:test')
const assert = require('node:assert/strict')
const {
  solar,
  torontoDay,
  previewSun,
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

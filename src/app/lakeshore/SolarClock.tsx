'use client'
import { useEffect, useLayoutEffect, useState, useRef, useMemo } from 'react'
import { useLight } from './Lakeshore'
import {
  compass,
  dateLabel,
  horizon,
  minute,
  previewSun,
  solar,
  time,
  torontoDay,
  zone,
  type SolarDay,
  type Sun,
} from './solar'

// On the fall transition both 1 AM hours exist. Spell out which one.
const fallTime = new Intl.DateTimeFormat('en-US', {
  timeZone: zone,
  hour: 'numeric',
  minute: '2-digit',
  timeZoneName: 'short',
})

function plot(day: SolarDay) {
  const { begin, span, rise, set } = day
  const points = Array.from({ length: 145 }, (_, i) =>
    solar(begin + (span * i) / 144),
  )
  const high = Math.max(...points.map((p) => p.altitude)),
    low = Math.min(...points.map((p) => p.altitude))
  const x = (t: number) => 8 + ((t - begin) * 284) / span
  const y = (a: number) => 9 + ((high - a) * 66) / (high - low)
  const line = (pts: Sun[]) =>
    'M' +
    pts
      .map((p) => x(p.t).toFixed(2) + ' ' + y(p.altitude).toFixed(2))
      .join(' L')
  const a = solar(rise),
    b = solar(set)
  return {
    x,
    y,
    zero: y(horizon),
    above: line([a, ...points.filter((p) => p.t > rise && p.t < set), b]),
    below:
      line([...points.filter((p) => p.t < rise), a]) +
      line([b, ...points.filter((p) => p.t > set)]),
  }
}

// Only the marker follows animation frames. The native range, accessible
// label and event buttons keep the requested value for immediate input.
function SunMarker({
  day,
  graph,
}: {
  day: SolarDay
  graph: ReturnType<typeof plot>
}) {
  const { follow } = useLight()
  const [frame, setFrame] = useState<{ pose: Sun; edge: number } | null>(null)
  useLayoutEffect(
    () => follow((pose, edge) => setFrame({ pose, edge })),
    [follow],
  )
  if (!frame) return null
  const { pose, edge } = frame
  const x = graph.x(pose.t)
  const y = graph.y(pose.altitude)
  const midnight = Math.min(pose.t - day.begin, day.end - pose.t)
  const fade = edge > 0 ? Math.max(0, 1 - midnight / edge) / 2 : 0
  const fill =
    pose.altitude < horizon - 0.0001
      ? 'var(--harbour)'
      : pose.t < day.noon
        ? 'var(--dawnChip)'
        : 'var(--duskChip)'
  const mark = (left: number, opacity: number) => (
    <g transform={`translate(${left} 0)`} opacity={opacity}>
      <path d="M0 3V81" stroke="currentColor" opacity=".46" />
      <g transform={`translate(0 ${y})`} fill={fill}>
        <circle r="13" opacity=".17" />
        <circle r="7.2" stroke="var(--linen)" strokeWidth="2.25" />
      </g>
    </g>
  )
  return (
    <>
      {mark(x, 1 - fade)}
      {fade > 0 && mark(x < 150 ? x + 284 : x - 284, fade)}
    </>
  )
}

function SunChart({ day, p }: { day: SolarDay; p: Sun }) {
  const { explore, select, choice } = useLight()
  const offset =
    choice === 'auto' ? null : Math.round((p.t - day.begin) / minute)
  const graph = useMemo(() => plot(day), [day])
  const range = useRef<HTMLInputElement>(null)
  const pointer = useRef<number | null>(null)
  // Match the track's two SVG margins. Clicking the current minute should
  // enter preview even when the native thumb has not changed its value.
  function seek(input: HTMLInputElement, clientX: number) {
    const box = input.getBoundingClientRect()
    let x = clientX - box.left
    // A CSS pixel can span five minutes. Make the three landmarks easy
    // to hit even when touch coordinates are rounded to physical pixels.
    // Use Toronto noon's graph position, including on 23- and 25-hour days.
    // Ease back to the regular scale outside the two-pixel target. A
    // hard snap would skip the first ten minutes of a setting sun.
    for (const t of [day.rise, day.noon, day.set]) {
      const mark = (graph.x(t) * box.width) / 300
      const delta = x - mark
      const distance = Math.abs(delta)
      if (distance >= 12) continue
      const u = Math.max(0, (distance - 2) / 10)
      x = mark + delta * u * (2 - u)
      break
    }
    const fraction = ((x * 300) / box.width - 8) / 284
    explore(previewSun(day, (fraction * day.span) / minute))
  }
  function jump(t: number) {
    range.current?.focus({ preventScroll: true })
    explore(previewSun(day, (t - day.begin) / minute), true)
  }
  useEffect(() => () => explore(null), [explore])
  const clock = day.span > 1440 * minute ? fallTime : time
  const label = clock.format(
    offset === null ? p.t : day.begin + offset * minute,
  )
  const phase =
    p.t < day.firstLight || p.t > day.dark
      ? 'Night'
      : p.t < day.rise
        ? p.altitude < -6
          ? 'Blue hour'
          : 'Dawn'
        : p.t > day.set
          ? p.altitude < -6
            ? 'Blue hour'
            : 'Afterglow'
          : p.altitude < 6
            ? 'Golden hour'
            : 'Daylight'
  const pos =
    Math.abs(p.t - day.rise) < 30000
      ? 'Sunrise'
      : Math.abs(p.t - day.set) < 30000
        ? 'Sunset'
        : phase + ' · ' + Math.round(p.altitude) + '° ' + compass(p.bearing)
  return (
    <div className="sunPanel" role="group" aria-label="Toronto sun path">
      <div className="sunReadout">
        <strong>{pos}</strong>
        {offset === null ? (
          <span>{dateLabel.format(p.t)}</span>
        ) : (
          <button
            type="button"
            onClick={() => {
              range.current?.focus({ preventScroll: true })
              select('auto')
            }}
          >
            <span aria-hidden="true">↺ </span>Now
          </button>
        )}
      </div>
      <div className="sunTrack">
        <svg viewBox="0 0 300 84" fill="none" aria-hidden="true">
          <defs>
            <linearGradient
              id="sun-arc"
              gradientUnits="userSpaceOnUse"
              x1={graph.x(day.rise)}
              x2={graph.x(day.set)}
            >
              <stop stopColor="var(--dawnChip)" />
              <stop offset=".48" stopColor="var(--duskGold)" />
              <stop offset="1" stopColor="var(--duskChip)" />
            </linearGradient>
            <linearGradient id="daylight-wash" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="var(--duskGold)" stopOpacity=".5" />
              <stop offset="1" stopColor="var(--duskGold)" stopOpacity=".05" />
            </linearGradient>
          </defs>
          <path d={graph.above + 'Z'} fill="url(#daylight-wash)" />
          <path
            d={'M3 ' + graph.zero + 'H297'}
            stroke="currentColor"
            opacity=".25"
          />
          <path
            d={graph.below}
            stroke="currentColor"
            opacity=".55"
            strokeLinecap="round"
            strokeWidth="1.6"
            strokeDasharray=".55 4.2"
          />
          <path
            d={graph.above}
            stroke="url(#sun-arc)"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {[day.rise, day.set].map((t) => (
            <circle
              key={t}
              cx={graph.x(t)}
              cy={graph.zero}
              r="3.7"
              fill={t === day.rise ? 'var(--dawnChip)' : 'var(--duskChip)'}
              stroke="var(--linen)"
              strokeWidth="1.5"
            />
          ))}
          <SunMarker day={day} graph={graph} />
        </svg>
        <input
          ref={range}
          type="range"
          min={0}
          max={day.span / minute - 1}
          step={1}
          value={offset ?? Math.floor((p.t - day.begin) / minute)}
          aria-label="Preview Toronto time"
          aria-valuetext={label + ' Toronto, ' + pos}
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return
            event.preventDefault()
            const input = event.currentTarget
            input.focus({ preventScroll: true })
            input.setPointerCapture(event.pointerId)
            pointer.current = event.pointerId
            seek(input, event.clientX)
          }}
          onPointerMove={(event) => {
            if (
              event.isPrimary &&
              event.currentTarget.hasPointerCapture(event.pointerId)
            )
              seek(event.currentTarget, event.clientX)
          }}
          onLostPointerCapture={(event) => {
            if (event.pointerId === pointer.current) pointer.current = null
          }}
          onChange={(event) => {
            // Touch browsers also fire a native range input after pointerdown.
            // Keep that second event from moving the marker off the target.
            // Keyboard and assistive input still use the native minute step.
            if (pointer.current === null)
              explore(previewSun(day, event.currentTarget.valueAsNumber))
          }}
        />
      </div>
      <div className="sunStops">
        {(
          [
            ['Sunrise', day.rise],
            ['Noon', day.noon],
            ['Sunset', day.set],
          ] as const
        ).map(([name, t]) => (
          <button
            key={name}
            type="button"
            className="eventTime"
            onClick={() => jump(t)}
            aria-pressed={Math.abs(p.t - t) < 30000}
          >
            {name}
            <strong>{time.format(t + 30000)}</strong>
          </button>
        ))}
      </div>
    </div>
  )
}

export function SolarClock() {
  const { now, explore, sun, choice } = useLight()
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const day = useMemo(() => (now ? torontoDay(now) : null), [now])
  useEffect(() => {
    if (!open) return
    function outside(e: Event) {
      if (!root.current?.contains(e.target as Node)) {
        explore(null)
        setOpen(false)
      }
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        explore(null)
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open, explore])
  const position = sun
  const preview = position !== null && choice !== 'auto'
  const displayed =
    preview && position ? Math.round(position.t / minute) * minute : now
  const label = displayed ? time.format(displayed) : 'Local time'
  const [, h, m] = label.match(/(\d+):(\d+)/) ?? ['', '0', '0']
  return (
    <div ref={root} className="solar" data-open={open}>
      <button
        type="button"
        ref={trigger}
        title="Explore today's sun path"
        aria-expanded={open}
        aria-label={
          (preview ? 'Preview' : 'Live') +
          ', Toronto ' +
          label +
          '. Explore the sun path'
        }
        onClick={() => setOpen(!open)}
      >
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10.3" />
          <path
            d="M12 12V6"
            transform={'rotate(' + (+h * 30 + +m * 0.5) + ' 12 12)'}
          />
          <path d="M12 12V4" transform={'rotate(' + +m * 6 + ' 12 12)'} />
        </svg>
        Toronto <time>{label}</time>
        {preview && <small>Preview</small>}
        <svg
          width="12"
          height="12"
          viewBox="0 0 16 16"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
          aria-hidden="true"
        >
          <path d="m4 6 4 4 4-4" />
        </svg>
      </button>
      {open && day && position ? (
        <SunChart key={day.begin} day={day} p={position} />
      ) : null}
    </div>
  )
}

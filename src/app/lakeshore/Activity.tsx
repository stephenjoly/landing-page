'use client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
  Suspense,
  addTransitionType,
  startTransition,
  useState,
  type PointerEvent,
} from 'react'
import type { Snapshot } from './activity-data'
import './activity.css'

type Series = (number | null)[]
type Period = 7 | 30
const metrics = ['tokens', 'dictation', 'github']
const titles = [
  'AI tokens processed',
  'Words dictated in Vowen',
  'GitHub contributions',
]
const units = ['tokens', 'words', 'contributions']
const sparkColors = ['var(--series0)', 'var(--series1)', 'var(--series2)']
const sum = (series: Series) => series.reduce<number>((s, v) => s + (v ?? 0), 0)
const number = (value: number) => value.toLocaleString('en-CA')
function compact(value: number) {
  for (const [step, suffix] of [
    [1e9, 'B'],
    [1e6, 'M'],
    [1e3, 'K'],
  ] as const) {
    if (value >= step)
      return Number((value / step).toFixed(value >= step * 10 ? 1 : 2)) + suffix
  }
  return number(value)
}
const pct = (share: number) =>
  share > 0 && share < 0.0005 ? '<0.1%' : (100 * share).toFixed(1) + '%'
function report(data: Snapshot, days: Period) {
  const groups = data.groups
    .map((group, i) => {
      const daily = group.daily.slice(-days)
      const variants = group.variants
        .map((v) => ({ name: v.name, total: days === 7 ? v.week : v.count }))
        .filter((v) => v.total > 0)
        .sort((a, b) => b.total - a.total)
      return {
        name: group.name,
        daily,
        variants,
        total: sum(daily),
        color: 'var(--series' + (i % 7) + ')',
      }
    })
    .filter((g) => g.total > 0)
    .sort((a, b) => b.total - a.total)
  const daily = Array.from({ length: days }, (_, i) =>
    sum(groups.map((g) => g.daily[i])),
  )
  const values = [daily, data.words.slice(-days), data.github.slice(-days)]
  const tokens = sum(daily)
  const index = days === 7 ? 1 : 0
  const date = (i: number, year = false) =>
    new Date(
      Date.parse(data.end + 'T12:00:00Z') - (days - 1 - i) * 86400000,
    ).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: year ? 'numeric' : undefined,
      timeZone: 'UTC',
    })
  const range = date(0) + ' – ' + date(days - 1, true)
  return {
    days,
    date,
    range,
    values,
    groups,
    tokens,
    read: pct(data.reads[index] / (tokens || 1)),
    out: compact(data.out[index]),
  }
}
type Report = ReturnType<typeof report>

function Spark({ series, index }: { series: Series; index: number }) {
  const color = sparkColors[index],
    peak = Math.max(1, ...series.map((v) => v ?? 0))
  const pts = series.map((v, i) => [
    2 + (86 * i) / (series.length - 1),
    29 - (26 * (v ?? 0)) / peak,
  ])
  const line = pts.map(([x, y]) => x.toFixed(2) + ' ' + y.toFixed(2)).join(' L')
  return (
    <svg viewBox="0 0 90 32" aria-hidden="true" fill={color}>
      {index === 0 ? (
        <>
          <path d={'M' + line + ' V31 H2Z'} opacity=".11" />
          <path
            d={'M' + line}
            fill="none"
            stroke={color}
            strokeWidth="1.8"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </>
      ) : (
        pts.map(([x, y], i) => (
          <rect
            x={x - 1}
            key={i}
            y={y}
            width={series.length === 7 ? 4 : 2}
            height={Math.max(1.6, 30 - y)}
            opacity={series[i] ? 1 : 0.32}
            rx="1"
          />
        ))
      )}
    </svg>
  )
}

function Measures({
  report,
  selected,
  set,
}: {
  report: Report
  selected?: number
  set?: (i: number) => void
}) {
  return (
    <div className="measures">
      {report.values.map((series, i) => {
        const children = (
          <>
            <strong>
              {i === 0 ? compact(sum(series)) : number(sum(series))}
            </strong>
            <Spark series={series} index={i} />
            <span>{titles[i]}</span>
          </>
        )
        return set ? (
          <button
            key={i}
            type="button"
            aria-controls="daily-chart"
            aria-pressed={i === selected}
            onClick={() => set(i)}
          >
            {children}
          </button>
        ) : (
          <Link
            key={i}
            href={'/lakeshore/lately?metric=' + metrics[i]}
            prefetch={false}
          >
            {children}
          </Link>
        )
      })}
    </div>
  )
}

export function ActivityStrip({ data }: { data: Snapshot }) {
  const summary = report(data, 30)
  return (
    <section className="activityStrip">
      <div className="headingLine">
        <h2>Lately</h2>
        <small>{data.example ? 'Sample data' : summary.range}</small>
        <Link href="/lakeshore/lately">Explore activity ↗</Link>
      </div>
      <Measures report={summary} />
      <small>
        {summary.read} of processed tokens were cache reads.{' '}
        {summary.groups.length >= 2 && (
          <>
            The most-used model families were {summary.groups[0].name} and{' '}
            {summary.groups[1].name}.
          </>
        )}
      </small>
    </section>
  )
}

function DailyChart({ summary, metric }: { summary: Report; metric: number }) {
  const [cursor, inspect] = useState<number | null>(null)
  const { values, groups, days, read, out, date } = summary
  const series = values[metric]
  const latest = days - 1
  const active = cursor ?? latest
  const max = Math.max(1, ...series.map((v) => v ?? 0))
  const unit = 10 ** Math.floor(Math.log10(max))
  const ceiling =
    [1, 1.2, 1.5, 1.8, 2, 2.4, 3, 4, 5, 6, 7.5, 9, 10]
      .map((v) => Math.round(v * unit))
      .find((v) => v >= max) ?? max
  const current = series[active]
  const valueLabel =
    current === null ? 'No record' : number(current) + ' ' + units[metric]
  const selected = date(active) + ' · ' + valueLabel
  const count = series.filter((v) => v).length
  const note =
    metric === 0
      ? read +
        ' were cache reads. ' +
        out +
        ' were output tokens. The total includes automated activity.'
      : metric === 1
        ? 'Vowen recorded words on ' +
          count +
          ' of ' +
          days +
          ' days. ' +
          (series.includes(null)
            ? 'A dash marks a day with no record.'
            : 'Only daily word counts are shown.')
        : 'Contributions on ' +
          count +
          ' of ' +
          days +
          ' days. GitHub counts commits, issues, pull requests and reviews.'
  const ticks = days === 7 ? [0, 1, 2, 3, 4, 5, 6] : [0, 5, 10, 15, 20, 25, 29]
  function inspectPointer(event: PointerEvent<HTMLInputElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const column = Math.floor(((event.clientX - box.left) * days) / box.width)
    inspect(Math.max(0, Math.min(latest, column)))
  }
  return (
    <figure className="activityChart" id="daily-chart">
      <figcaption>
        <strong>
          {['Tokens', 'Words dictated', 'GitHub contributions'][metric]} by day
        </strong>
        <span>
          {cursor === null
            ? number(sum(series)) + ' ' + units[metric]
            : selected}
        </span>
      </figcaption>
      <div className="plot">
        {[0, 1, 2, 3].map((i) => (
          <div
            className="guide"
            key={i}
            style={{ bottom: (i / 3) * 100 + '%' }}
          >
            <b>{compact(Math.round((ceiling * i) / 3))}</b>
          </div>
        ))}
        <div className="columns" aria-hidden="true">
          {series.map((value, i) => (
            <div
              key={i}
              className="column"
              data-dim={cursor !== null && i !== cursor}
            >
              <div
                className="stack"
                style={{ height: (100 * (value ?? 0)) / ceiling + '%' }}
              >
                {metric === 0 ? (
                  groups.map((g) => (
                    <i
                      key={g.name}
                      style={{ flexGrow: g.daily[i], background: g.color }}
                    />
                  ))
                ) : (
                  <i style={{ flexGrow: 1, background: sparkColors[metric] }} />
                )}
              </div>
              {value === null ? <b>–</b> : null}
              {ticks.includes(i) && <small>{date(i)}</small>}
            </div>
          ))}
        </div>
        <input
          type="range"
          min="0"
          max={latest}
          step="1"
          value={active}
          aria-label={'Inspect ' + units[metric] + ' by date'}
          aria-valuetext={selected}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return
            // The native thumb is narrower than the chart at both ends.
            // Hit the actual column and keep the range for keyboard input.
            e.preventDefault()
            e.currentTarget.focus({ preventScroll: true })
            e.currentTarget.setPointerCapture(e.pointerId)
            inspectPointer(e)
          }}
          onPointerMove={(e) => {
            if (
              e.pointerType === 'mouse' ||
              e.currentTarget.hasPointerCapture(e.pointerId)
            )
              inspectPointer(e)
          }}
          onChange={(e) => inspect(e.currentTarget.valueAsNumber)}
          onPointerLeave={(e) => {
            // A touch generates pointerleave immediately on lift. Keep
            // its readout until the visitor taps elsewhere.
            if (
              e.pointerType === 'mouse' &&
              !e.currentTarget.matches(':focus-visible')
            )
              inspect(null)
          }}
          onFocus={() => inspect(active)}
          onBlur={() => inspect(null)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') e.currentTarget.blur()
          }}
        />
      </div>
      <p>
        {cursor !== null && metric === 0 && series[cursor]
          ? groups
              .filter((g) => g.daily[cursor])
              .sort((a, b) => b.daily[cursor] - a.daily[cursor])
              .map((g) => g.name + ' ' + compact(g.daily[cursor]))
              .join('  ·  ')
          : note}
      </p>
    </figure>
  )
}

function Families({ summary }: { summary: Report }) {
  return (
    <section className="models">
      <div className="headingLine">
        <h2>Models I used</h2>
        <small>Share of tokens processed</small>
      </div>
      {summary.groups.map((g) => {
        const fraction = g.total / summary.tokens
        const totalOnly =
          g.variants.length === 1 && g.variants[0].name === g.name
        const variants = totalOnly ? [] : g.variants
        return (
          <details key={g.name}>
            <summary>
              <strong>
                <i style={{ background: g.color }} />
                {g.name}
              </strong>
              <span className="variantLabel">
                {variants
                  .slice(0, 2)
                  .map((v) => v.name)
                  .join(', ')}
                {variants.length > 2 ? ' +' + (variants.length - 2) : ''}
              </span>
              <span className="share">
                <i
                  style={{
                    width: Math.max(0.8, fraction * 100) + '%',
                    background: g.color,
                  }}
                />
              </span>
              <span>{compact(g.total)}</span>
              <span>{pct(fraction)}</span>
              <span className="angle" aria-hidden="true">
                ⌄
              </span>
            </summary>
            {g.variants.map((v) => (
              <p key={v.name}>
                {totalOnly ? 'Total' : v.name}
                <span>{number(v.total)} tokens</span>
              </p>
            ))}
          </details>
        )
      })}
    </section>
  )
}

function changeView(key: 'metric' | 'days', value: string) {
  const url = new URL(window.location.href)
  url.searchParams.set(key, value)
  startTransition(() => {
    addTransitionType('in-page')
    window.history.replaceState(null, '', url)
  })
}

function ActivityView({
  data,
  days = 30,
  metric = 0,
}: {
  data: Snapshot
  days?: Period
  metric?: number
}) {
  const summary = report(data, days)
  return (
    <div className="lakeInner activityPage">
      <div className="lakeWidth">
        <div className="headingLine">
          <h1>Lately</h1>
          <small>
            {data.example && 'Sample · '}
            {summary.range}
          </small>
          <div className="segments frost" role="group" aria-label="Time range">
            {([7, 30] as const).map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={days === n}
                onClick={() => changeView('days', String(n))}
              >
                {n} days
              </button>
            ))}
          </div>
        </div>
        <Measures
          report={summary}
          selected={metric}
          set={(i) => changeView('metric', metrics[i])}
        />
        <DailyChart
          key={days + '-' + metric}
          summary={summary}
          metric={metric}
        />
        <Families summary={summary} />
        <section className="practice">
          <h2>AI in practice</h2>
          <Link href="/lakeshore/work/job-architecture-total-rewards">
            <h3>Matching jobs for a pay review ↗</h3>
            <p>
              I used Python and generative AI to match roles across employers.
              The tool reached 90% accuracy and saved over $17,000 on the
              project.
            </p>
          </Link>
          <Link href="/lakeshore/work/social-knowledge">
            <h3>Searching my video archive ↗</h3>
            <p>
              I built Social Knowledge to transcribe saved videos. Now I can
              find a clip by searching for a phrase I remember.
            </p>
          </Link>
          <small>
            {data.example
              ? 'These figures are examples. No personal accounts are connected.'
              : 'This snapshot combines Token Monitor totals, Vowen word counts and my public GitHub calendar. It includes cached tokens and counts automated reviews separately.'}
          </small>
        </section>
      </div>
    </div>
  )
}

function SelectedActivity({ data }: { data: Snapshot }) {
  const params = useSearchParams()
  return (
    <ActivityView
      data={data}
      days={params.get('days') === '7' ? 7 : 30}
      metric={Math.max(0, metrics.indexOf(params.get('metric') ?? ''))}
    />
  )
}

export function Activity({ data }: { data: Snapshot }) {
  return (
    <Suspense fallback={<ActivityView data={data} />}>
      <SelectedActivity data={data} />
    </Suspense>
  )
}

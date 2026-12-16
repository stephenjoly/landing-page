'use client'
import Link from 'next/link'
import { useState } from 'react'
import { activity } from './activity-data'
const total = (a: number[]) => a.reduce((s, v) => s + v, 0)
const number = (n: number) => n.toLocaleString('en-CA')
const concise = new Intl.NumberFormat('en', {
  notation: 'compact',
  maximumFractionDigits: 2,
})
const metrics = [
  {
    title: 'AI tokens processed',
    color: 'var(--harbour)',
    values: activity.words.map((_, i) =>
      total(activity.groups.map((g) => g.daily[i])),
    ),
  },
  {
    title: 'Words dictated in Vowen',
    color: '#299f9c',
    values: activity.words,
  },
  { title: 'GitHub contributions', color: '#e49a32', values: activity.github },
]
function Measures({
  days,
  selected,
  set,
}: {
  days: number
  selected?: number
  set?: (i: number) => void
}) {
  return (
    <div className="measures">
      {metrics.map(({ title, color, values }, i) => {
        const range = values.slice(-days),
          max = Math.max(...range, 1)
        const contents = (
          <>
            <strong>
              {i === 0 ? concise.format(total(range)) : number(total(range))}
            </strong>
            <svg viewBox="0 0 90 28" aria-hidden="true" fill={color}>
              {range.map((v, j) => (
                <rect
                  x={(j * 90) / days}
                  width={70 / days}
                  y={27 - (v / max) * 25}
                  height={Math.max((v / max) * 25, 1)}
                  key={j}
                />
              ))}
            </svg>
            <span>{title}</span>
          </>
        )
        return set ? (
          <button
            type="button"
            key={title}
            aria-pressed={selected === i}
            onClick={() => set(i)}
          >
            {contents}
          </button>
        ) : (
          <div key={title}>{contents}</div>
        )
      })}
    </div>
  )
}
export function ActivityStrip() {
  return (
    <section className="activityStrip">
      <div className="headingLine">
        <h2>Lately</h2>
        <Link href="/lakeshore/lately">Explore activity ↗</Link>
      </div>
      <Measures days={30} />
      <small>{activity.caption}</small>
    </section>
  )
}
export function Activity() {
  const [days, setDays] = useState(30)
  const [metric, select] = useState(0)
  const { title, values, color } = metrics[metric]
  const shown = values.slice(-days)
  const maximum = Math.max(...shown, 1)
  const groups = activity.groups
    .map((g) => ({ name: g.name, count: total(g.daily.slice(-days)) }))
    .sort((a, b) => b.count - a.count)
  const tokens = total(groups.map((g) => g.count))
  return (
    <div className="lakeInner">
      <div className="lakeWidth">
        <div className="headingLine">
          <h1>
            <em>Lately</em>
          </h1>
          <div className="segments frost" role="group" aria-label="Time range">
            {[7, 30].map((n) => (
              <button
                type="button"
                key={n}
                aria-pressed={days === n}
                onClick={() => setDays(n)}
              >
                {n} days
              </button>
            ))}
          </div>
        </div>
        <p className="lakeIntro">{activity.caption}</p>
        <Measures days={days} set={select} selected={metric} />
        <figure className="activityChart">
          <figcaption>
            {title} by day · {number(total(shown))}
          </figcaption>
          <div>
            {shown.map((v, i) => (
              <span
                key={i}
                style={{
                  height: Math.max(0.8, (v / maximum) * 100) + '%',
                  background: color,
                }}
                title={'Day ' + (i + 1) + ' · ' + number(v)}
                aria-label={'Day ' + (i + 1) + ' · ' + number(v)}
              />
            ))}
          </div>
        </figure>
        <h2>Models by token use</h2>
        {groups.map(({ name, count }) => (
          <div className="modelRow" key={name}>
            <strong>{name}</strong>
            <meter
              min={0}
              max={tokens || 1}
              value={count}
              aria-label={name + ' share'}
            />
            <span>{concise.format(count)}</span>
            <small>{((100 * count) / (tokens || 1)).toFixed(1)}%</small>
          </div>
        ))}
      </div>
    </div>
  )
}

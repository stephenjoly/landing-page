import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

type Series = (number | null)[]
export type Family = {
  name: string
  daily: number[]
  variants: { name: string; count: number; week: number }[]
}
export type Snapshot = {
  end: string
  words: Series
  github: number[]
  groups: Family[]
  reads: [number, number]
  out: [number, number]
  example?: boolean
}

// The public build always works without a connection to personal accounts.
function example(): Snapshot {
  const series = (seed: number, max: number) =>
    Array.from({ length: 30 }, (_, i) =>
      Math.round(
        max *
          (0.47 +
            0.32 * Math.sin(seed * i + 0.4) +
            0.17 * Math.cos(seed * i * 3)) *
          (i % 9 === 1 ? 1.8 : 1),
      ),
    )
  const families = [
    'GPT',
    'Grok',
    'DeepSeek',
    'Gemini',
    'Claude',
    'Auto-review',
    'Other',
  ]
  const groups = families.map((name, i) => {
    const daily = series(
      0.68 + i * 0.33,
      [362, 295, 71, 67, 40, 38, 4][i] * 1000000,
    )
    const sum = (days: number) => daily.slice(-days).reduce((s, v) => s + v, 0)
    return { name, daily, variants: [{ name, count: sum(30), week: sum(7) }] }
  })
  const total = (days: number) =>
    groups.reduce(
      (sum, g) => sum + g.daily.slice(-days).reduce((a, b) => a + b, 0),
      0,
    )
  const both = (share: number): [number, number] => [
    Math.round(total(30) * share),
    Math.round(total(7) * share),
  ]
  return {
    example: true,
    end: '2026-12-12',
    words: series(0.51, 8100),
    github: series(1.3, 12),
    groups,
    reads: both(0.89),
    out: both(0.02),
  }
}

export function getActivity(): Snapshot {
  if (
    process.env.NODE_ENV !== 'development' &&
    process.env.LAKESHORE_LOCAL_ACTIVITY !== '1'
  )
    return example()
  const file = join(process.cwd(), 'output', 'lakeshore', 'activity.json')
  if (!existsSync(file)) return example()
  const data: Snapshot = JSON.parse(readFileSync(file, 'utf8'))
  // Allow only the fields plotted on the two pages into the browser bundle.
  const counts = (values: Series, length = 30) => {
    if (
      values.length !== length ||
      !values.every((n) => n === null || (Number.isSafeInteger(n) && n >= 0))
    )
      throw Error('Invalid activity totals')
    return values
  }
  const nameOf = (value: string) => {
    if (typeof value !== 'string' || value.length > 60)
      throw Error('Invalid model label')
    return value
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.end) || !data.groups.length)
    throw Error('Invalid snapshot')
  counts(data.reads, 2)
  counts(data.out, 2)
  counts(data.github)
  const groups = data.groups.map(({ name, daily, variants }) => {
    counts(daily)
    return {
      name: nameOf(name),
      daily,
      variants: variants.map(({ name, count, week }) => {
        counts([count, week], 2)
        return { name: nameOf(name), count, week }
      }),
    }
  })
  return {
    end: data.end,
    reads: data.reads,
    out: data.out,
    words: counts(data.words),
    github: data.github,
    groups,
  }
}

'use client'

import { useState } from 'react'

export function ReportTime() {
  const [runs, setRuns] = useState(1)
  const seconds = runs * 15
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  const runtime = [minutes && minutes + ' min', remainder && remainder + ' sec']
    .filter(Boolean)
    .join(' ')
  return (
    <figure className="timeStudy">
      <label htmlFor="runs">
        Report runs <output>{runs}</output>
      </label>
      <input
        type="range"
        id="runs"
        min="1"
        max="52"
        value={runs}
        onChange={(e) => setRuns(e.target.valueAsNumber)}
      />
      <dl aria-live="polite" aria-atomic="true">
        <div>
          <dt>Manual processing</dt>
          <dd>{2 * runs} hours</dd>
        </div>
        <div>
          <dt>Script runtime</dt>
          <dd>{runtime}</dd>
        </div>
      </dl>
      <figcaption>
        Illustrative totals at the original timings. Review and delivery time
        are excluded.
      </figcaption>
    </figure>
  )
}

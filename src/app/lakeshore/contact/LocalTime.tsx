'use client'

import { useLight } from '../Lakeshore'
import { time } from '../solar'

export function LocalTime() {
  const { now } = useLight()
  return (
    <p className="reachTime">
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
      Toronto, Canada{' '}
      {now && (
        <>
          <span aria-hidden="true"> · </span>
          <time dateTime={new Date(now).toISOString()}>{time.format(now)}</time>
        </>
      )}
    </p>
  )
}

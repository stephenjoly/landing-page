'use client'

import { useState, type ReactNode } from 'react'

export function SoftwarePicker({
  items,
}: {
  items: { label: string; icon: ReactNode; story: ReactNode }[]
}) {
  const [index, show] = useState(0)
  return (
    <div className="softwarePicker">
      <div className="softwareStack" aria-live="polite" aria-atomic="true">
        {items.map(({ label, story }, i) => (
          <div
            key={label}
            className={index === i ? 'activeProduct' : undefined}
          >
            {story}
          </div>
        ))}
      </div>
      <div
        className="softwareChoices"
        role="group"
        aria-label="Featured software"
      >
        {items.map(({ label, icon }, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={index === i}
            onClick={() => show(i)}
          >
            {icon}
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

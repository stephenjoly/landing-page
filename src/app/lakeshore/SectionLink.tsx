'use client'

import Link from 'next/link'
import type { ComponentProps } from 'react'

// A native hash entry has no Next route state to restore on Back. Keep
// that state for new destinations and scroll repeated jumps ourselves.
export function SectionLink({
  href,
  ...props
}: ComponentProps<'a'> & { href: `#${string}` }) {
  return (
    <Link
      {...props}
      href={href}
      transitionTypes={['in-page']}
      onNavigate={(event) => {
        if (window.location.hash !== href) return
        event.preventDefault()
        document.getElementById(href.slice(1))?.scrollIntoView()
      }}
    />
  )
}

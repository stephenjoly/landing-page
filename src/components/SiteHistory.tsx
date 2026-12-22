import Link from 'next/link'
import { Container } from '@/components/Container'
import { currentSite, siteHistory } from '@/lib/siteHistory'

export function HistoryIcon() {
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 11a9 9 0 1 1 2.4 7.2M3 5.5V11h5.5M12 7.5V12l3 2" />
    </svg>
  )
}

export function SiteHistory({ active }: { active: string }) {
  return (
    <Container className="flex-none print:hidden">
      <nav
        aria-label="Website history"
        className="flex flex-wrap items-center justify-between gap-x-5 border-b border-zinc-100 text-sm font-medium text-zinc-600 dark:border-zinc-800 dark:text-zinc-300"
      >
        <div className="flex flex-wrap items-center gap-x-3">
          <HistoryIcon />
          {siteHistory.map(({ href, label }) =>
            href === active ? (
              <span key={href} aria-current="true" className="py-3">
                {label}
              </span>
            ) : (
              <Link key={href} className="py-3 hover:underline" href={href}>
                {label}
              </Link>
            ),
          )}
        </div>
        <Link
          href={currentSite.href}
          className="py-3 text-teal-700 underline-offset-4 hover:underline dark:text-teal-400"
        >
          {currentSite.label} <span aria-hidden="true">→</span>
        </Link>
      </nav>
    </Container>
  )
}

'use client'

import { usePathname } from 'next/navigation'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { PageMotion } from '@/components/PageMotion'
import { SiteHistory } from '@/components/SiteHistory'
import { editionFor } from '@/lib/siteHistory'

export function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  if (pathname === '/lakeshore' || pathname.startsWith('/lakeshore/')) {
    return children
  }

  const edition = editionFor(pathname)
  return (
    <>
      <div className="fixed inset-0 flex justify-center sm:px-8">
        <div className="flex w-full max-w-7xl lg:px-8">
          <div className="w-full bg-white ring-1 ring-zinc-100 dark:bg-zinc-900 dark:ring-zinc-300/20" />
        </div>
      </div>
      <div className="relative flex w-full flex-col">
        {edition && <SiteHistory active={edition.href} />}
        <Header />
        <PageMotion>{children}</PageMotion>
        <Footer />
      </div>
    </>
  )
}

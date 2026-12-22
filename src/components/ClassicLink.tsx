'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { editionFor } from '@/lib/siteHistory'

export function useClassicPathname() {
  const path = usePathname()
  const edition = editionFor(path)
  return edition ? path.slice(edition.href.length) || '/' : path
}

export default function ClassicLink({
  href,
  ...props
}: React.ComponentProps<typeof Link>) {
  const edition = editionFor(usePathname())
  if (
    edition &&
    typeof href === 'string' &&
    href.startsWith('/') &&
    !href.startsWith('//') &&
    !props.download
  ) {
    href = edition.href + (href === '/' ? '' : href)
  }
  return <Link {...props} href={href} />
}

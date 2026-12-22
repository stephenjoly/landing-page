export const currentSite = { href: '/lakeshore', label: 'Back to the redesign' }

// Newest first. Each edition owns a stable path, including its inner pages.
export const siteHistory = [{ href: '/history/v1', label: 'Version 1' }]

export function editionFor(pathname: string) {
  return siteHistory.find(
    ({ href }) => pathname === href || pathname.startsWith(href + '/'),
  )
}

import Link from '@/components/ClassicLink'
import { ThemeSelector } from '@/components/ThemeSelector'

import { ContainerInner, ContainerOuter } from '@/components/Container'

function NavLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      className="transition hover:text-teal-500 dark:hover:text-teal-400"
    >
      {children}
    </Link>
  )
}

export function Footer() {
  return (
    <footer className="mt-32 flex-none">
      <ContainerOuter>
        <div className="border-t border-zinc-100 pt-10 pb-16 dark:border-zinc-700/40">
          <ContainerInner>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex flex-col items-center gap-4 lg:items-start">
                <div className="flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  <NavLink href="/">Home</NavLink>
                  <NavLink href="/about">About</NavLink>
                  <NavLink href="/articles">Articles</NavLink>
                  <NavLink href="/projects">Projects</NavLink>
                  <NavLink href="/cv">CV</NavLink>
                  <NavLink href="/speaking">Speaking</NavLink>
                  <NavLink href="/uses">Uses</NavLink>
                  <NavLink href="/contact">Contact</NavLink>
                </div>
                <p className="text-sm text-zinc-400 dark:text-zinc-500">
                  &copy; {new Date().getFullYear()} Stephen Joly
                </p>
              </div>
              <ThemeSelector />
            </div>
          </ContainerInner>
        </div>
      </ContainerOuter>
    </footer>
  )
}

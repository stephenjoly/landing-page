'use client'
import { useEffect, useRef, useState } from 'react'
import { SectionLink } from '../SectionLink'

type Chapter = { id: string; title: string }
export function Contents({ chapters }: { chapters: Chapter[] }) {
  const [active, mark] = useState('overview')
  const menu = useRef<HTMLDetailsElement>(null)
  const index = [{ id: 'overview', title: 'Overview' }, ...chapters]
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('.cvChapter'),
    )
    let frame = 0
    function update() {
      frame = 0
      const edge = Math.max(160, window.innerHeight * 0.26)
      const last =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 3
      const current = last
        ? sections.at(-1)
        : sections
            .filter((node) => node.getBoundingClientRect().top <= edge)
            .at(-1)
      mark(current?.id ?? 'overview')
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    function close(event: PointerEvent) {
      if (menu.current && !menu.current.contains(event.target as Node))
        menu.current.open = false
    }
    update()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    document.addEventListener('pointerdown', close)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
      document.removeEventListener('pointerdown', close)
    }
  }, [])
  const links = (
    <nav aria-label="On this page">
      {index.map(({ id, title }) => (
        <SectionLink
          key={id}
          href={`#${id}`}
          aria-current={active === id ? 'location' : undefined}
          onClick={() => {
            if (menu.current) menu.current.open = false
          }}
        >
          {title}
        </SectionLink>
      ))}
    </nav>
  )
  return (
    <aside className="cvContents">
      <div>
        <p>On this page</p>
        {links}
      </div>
      <details
        ref={menu}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.currentTarget.open = false
            e.currentTarget.querySelector('summary')?.focus()
          }
        }}
      >
        <summary>
          On this page{' '}
          <span>{index.find((i) => i.id === active)?.title}　⌄</span>
        </summary>
        {links}
      </details>
    </aside>
  )
}

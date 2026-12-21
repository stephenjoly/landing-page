'use client'

import Link from 'next/link'
import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Project } from './catalogue'

const kinds = ['All', 'Consulting', 'Software'] as const
type Highlight = { slug: string; kind: Project['kind']; card: ReactNode }

// Keep a visitor's place across case studies without storing searches or
// putting search terms in shared URLs. Leaving Work clears the selection.
function useFilters() {
  const [type, choose] = useState<(typeof kinds)[number]>('All')
  const [query, search] = useState('')
  const [expanded, expand] = useState(false)
  function filter(next: typeof type) {
    choose(next)
    search('')
    expand(false)
  }
  return { type, filter, query, search, expanded, expand }
}
const Filters = createContext<ReturnType<typeof useFilters> | null>(null)

export function WorkSession({ children }: { children: ReactNode }) {
  const filters = useFilters()
  return <Filters.Provider value={filters}>{children}</Filters.Provider>
}

export function Collection({
  projects,
  highlights,
}: {
  projects: Project[]
  highlights: Highlight[]
}) {
  const { type, filter, query, search, expanded, expand } = useContext(Filters)!
  const include = (item: Project | Highlight) =>
    type === 'All' || item.kind === type
  const selected = projects.filter(include)
  const term = query.toLowerCase().trim()
  const results = selected.filter((p) =>
    [p.name, p.detail, p.meta, p.kind, p.topic]
      .join(' ')
      .toLowerCase()
      .includes(term),
  )
  const limit = 8
  const visible = expanded || term ? results : results.slice(0, limit)

  return (
    <div className="lakeWidth">
      <header className="workIntro">
        <h1>
          Selected <em>work</em>
        </h1>
        <div className="segments frost" aria-label="Project types" role="group">
          {kinds.map((kind) => (
            <button
              type="button"
              key={kind}
              aria-pressed={type === kind}
              onClick={() => filter(kind)}
            >
              {kind}
              {kind !== 'All' && (
                <span> · {projects.filter((p) => p.kind === kind).length}</span>
              )}
            </button>
          ))}
        </div>
        <p>
          {type === 'Software'
            ? 'Tools I’ve built for my own use and shared with others.'
            : type === 'Consulting'
              ? 'Selected client engagements from my time at Deloitte Canada.'
              : 'Client work at Deloitte Canada and software I build on my own time.'}
        </p>
        <Link href="#index" transitionTypes={['in-page']}>
          Index ({selected.length}) <span aria-hidden="true">↓</span>
        </Link>
      </header>
      <div className="projectGrid" key={type}>
        {highlights.filter(include).map(({ slug, card }) => (
          <div key={slug} data-story={slug}>
            {card}
          </div>
        ))}
      </div>
      <section id="index" aria-labelledby="index-heading">
        <div className="headingLine">
          <h2 id="index-heading">Project index</h2>
          <label className="findProject">
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              width="18"
              height="18"
              stroke="currentColor"
              fill="none"
              strokeWidth="1.7"
              strokeLinecap="round"
            >
              <circle cx="8.6" cy="8.6" r="6.1" />
              <path d="m13 13 5 5" />
            </svg>
            <input
              type="search"
              placeholder="Search projects"
              aria-label="Search projects"
              value={query}
              onChange={(e) => search(e.currentTarget.value)}
            />
          </label>
        </div>
        <div className="indexCount">
          <span role="status">
            {results.length} {type === 'All' ? '' : type.toLowerCase() + ' '}
            {results.length === 1 ? 'project' : 'projects'}
          </span>
          {(type !== 'All' || query) && (
            <button type="button" onClick={() => filter('All')}>
              Clear filters
            </button>
          )}
        </div>
        <ul id="project-list">
          {visible.map((p) => {
            const external = p.href?.startsWith('https://')
            const content = (
              <>
                <strong>{p.name}</strong>
                <span>{p.topic}</span>
                <small>{p.meta}</small>
                <span className="projectArrow" aria-hidden="true">
                  {p.href ? (external ? '↗' : '→') : ''}
                </span>
                {p.kind === 'Software' && <p>{p.detail}</p>}
              </>
            )
            return (
              <li key={p.name} className="projectRow">
                {p.href ? (
                  external ? (
                    <a href={p.href}>{content}</a>
                  ) : (
                    <Link href={p.href} prefetch={false}>
                      {content}
                    </Link>
                  )
                ) : (
                  <div>{content}</div>
                )}
              </li>
            )
          })}
        </ul>
        {!results.length && (
          <p>No projects matched. Try a different name, topic or year.</p>
        )}
        {!term && results.length > limit && (
          <button
            className="pill frost expandIndex"
            type="button"
            aria-expanded={expanded}
            aria-controls="project-list"
            onClick={() => {
              if (expanded) document.getElementById('index')?.scrollIntoView()
              expand(!expanded)
            }}
          >
            {expanded
              ? 'Show fewer projects'
              : 'Show all ' + results.length + ' projects'}{' '}
            <span aria-hidden="true">{expanded ? '↑' : '↓'}</span>
          </button>
        )}
      </section>
    </div>
  )
}

'use client'

import Image from 'next/image'
import Link from 'next/link'
import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Project } from './catalogue'
import { SectionLink } from '../SectionLink'

const kinds = ['All', 'Consulting', 'Software'] as const
type Highlight = { slug: string; kind: Project['kind']; card: ReactNode }

// Keep a visitor's place across case studies without storing searches or
// putting search terms in shared URLs. Leaving Work clears the selection.
function useFilters() {
  const [type, choose] = useState<(typeof kinds)[number]>('All')
  const [topic, setTopic] = useState('')
  const [query, search] = useState('')
  const [expanded, expand] = useState(false)
  function filter(next: typeof type) {
    choose(next)
    setTopic('')
    search('')
    expand(false)
  }
  return { type, filter, topic, setTopic, query, search, expanded, expand }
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
  const { type, filter, topic, setTopic, query, search, expanded, expand } =
    useContext(Filters)!
  const selected = projects.filter(
    (item) => type === 'All' || item.kind === type,
  )
  const topics = [...new Set(selected.map((p) => p.topic))].sort()
  function focusIndex() {
    document.getElementById('project-topic')?.focus({ preventScroll: true })
    document.getElementById('index')?.scrollIntoView({ block: 'start' })
  }
  function changeTopic(next: string) {
    setTopic(next)
    expand(false)
    focusIndex()
  }
  const term = query.toLowerCase().trim()
  const words = term.split(/\s+/)
  const results = selected.filter((p) => {
    if (topic && topic !== p.topic) return false
    const text = [p.name, p.detail, p.meta, p.kind, p.topic]
      .join(' ')
      .toLowerCase()
    return words.every((word) => text.includes(word))
  })
  const limit = 8
  // Don't make someone open the entire list to see a single extra row.
  const canCollapse = !term && results.length > limit + 1
  const visible = !canCollapse || expanded ? results : results.slice(0, limit)

  function toggleList() {
    expand(!expanded)
    // The button moves to the end of the list. Continue through the new
    // rows instead of sending the next Tab all the way to the footer.
    requestAnimationFrame(() => {
      if (expanded) return focusIndex()
      const first = document.getElementById('project-list')?.children[limit]
      first?.querySelector('a')?.focus({ preventScroll: true })
      first?.scrollIntoView({ block: 'nearest' })
    })
  }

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
            ? 'A PowerPoint add-in, a video archive and other tools I use.'
            : type === 'Consulting'
              ? 'Projects from my time at Deloitte Canada.'
              : 'Consulting at Deloitte Canada and software I build in my own time.'}
        </p>
        <SectionLink href="#index">
          Index ({selected.length}) <span aria-hidden="true">↓</span>
        </SectionLink>
      </header>
      {kinds.slice(1).map((kind) => {
        if (type !== 'All' && kind !== type) return null
        const showTitle = type === 'All' && kind === 'Software'
        return (
          <section key={type + kind} className="featureGroup" aria-label={kind}>
            {showTitle && <h2>Software</h2>}
            <div className="projectGrid" data-kind={kind}>
              {highlights
                .filter((h) => h.kind === kind)
                .map(({ slug, card }) => (
                  <div key={slug} data-story={slug}>
                    {card}
                  </div>
                ))}
            </div>
          </section>
        )
      })}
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
          <label className="topicFilter">
            <select
              id="project-topic"
              aria-label="Filter by topic"
              value={topic}
              onChange={(event) => changeTopic(event.currentTarget.value)}
            >
              <option value="">All topics</option>
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <svg
              viewBox="0 0 16 16"
              fill="none"
              width="16"
              height="16"
              aria-hidden="true"
            >
              <path
                d="m4 6 4 4 4-4"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </label>
          <span role="status">
            {results.length} {type === 'All' ? '' : type.toLowerCase() + ' '}
            {results.length === 1 ? 'project' : 'projects'}
          </span>
          {(type !== 'All' || query || topic) && (
            <button
              type="button"
              onClick={() => {
                filter('All')
                // Clearing a category restores the featured rows above the index.
                requestAnimationFrame(focusIndex)
              }}
            >
              Clear filters
            </button>
          )}
        </div>
        <ul id="project-list">
          {visible.map((p) => (
            <li key={p.slug} className="projectRow">
              <Link href={'/lakeshore/work/' + p.slug} prefetch={false}>
                <Image
                  className="indexLogo"
                  data-employer={
                    p.kind === 'Consulting' ? 'Deloitte Canada' : undefined
                  }
                  src={p.logo}
                  width={44}
                  height={44}
                  alt=""
                />
                <div>
                  <strong>{p.name}</strong>
                  <small>{p.meta}</small>
                </div>
                <span className="projectArrow" aria-hidden="true">
                  →
                </span>
              </Link>
              {!topic && (
                <button
                  type="button"
                  className="projectTag"
                  data-topic={p.topic}
                  aria-label={'Filter by ' + p.topic}
                  onClick={() => changeTopic(p.topic)}
                >
                  {p.topic}
                </button>
              )}
            </li>
          ))}
        </ul>
        {!results.length && (
          <p>No projects matched. Try another topic, name or year.</p>
        )}
        {canCollapse && (
          <button
            className="pill frost expandIndex"
            type="button"
            aria-expanded={expanded}
            aria-controls="project-list"
            onClick={toggleList}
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

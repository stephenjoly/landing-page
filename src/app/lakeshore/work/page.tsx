'use client'

import { useState } from 'react'
import { codingProjects, consultingProjects } from '../../projects/data'
import { AirportArt, ReportArt, LibraryArt, MatchArt } from '../Art'

const work = [
  ...consultingProjects.map((p) => ({
    type: 'Consulting',
    name: p.shortTitle,
    id: p.slug,
    href: '/projects?tab=consulting&case=' + p.slug,
    detail: p.outcome,
    meta: p.year,
  })),
  ...codingProjects.map((p) => ({
    type: 'Software',
    name: p.name,
    id: p.name,
    href: p.link?.href,
    detail: p.description,
    meta: p.status === 'wip' ? 'In progress' : 'Software',
  })),
]
const features = [
  {
    id: 'airport-workforce-readiness',
    title: 'Staffing an airport expansion',
    Art: AirportArt,
    text: 'Which skills should the airport hire for, and which could it develop? I built a model that other project teams went on to reuse.',
  },
  {
    id: 'crm-reporting-automation',
    title: 'Two hours of prep in 15 seconds',
    Art: ReportArt,
    text: 'I automated a sales team’s report preparation and built a dashboard so they could explore the pipeline themselves.',
  },
  {
    id: 'job-architecture-total-rewards',
    title: 'Matching jobs across employers',
    Art: MatchArt,
    text: 'I used AI to match jobs across organizations before union negotiations.',
  },
  {
    id: 'Social Knowledge',
    title: 'Social Knowledge',
    Art: LibraryArt,
    text: 'A searchable archive of the moments I want to remember from the videos I save.',
  },
]
export default function Work() {
  const [type, choose] = useState('All')
  const [query, search] = useState('')
  const subset = work.filter((p) => type === 'All' || p.type === type)
  const results = subset.filter((p) =>
    (p.name + ' ' + p.detail + ' ' + p.meta)
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  )
  return (
    <div className="lakeInner">
      <div className="lakeWidth">
        <div className="headingLine">
          <h1>
            Selected <em>work</em>
          </h1>
          <a className="pill frost" href="#index">
            ↓ Index
          </a>
          <div
            className="segments frost"
            aria-label="Project types"
            role="group"
          >
            {['All', 'Software', 'Consulting'].map((kind) => (
              <button
                type="button"
                key={kind}
                aria-pressed={type === kind}
                onClick={() => {
                  choose(kind)
                  search('')
                }}
              >
                {kind}
                {kind === 'All'
                  ? ''
                  : ' · ' + work.filter((p) => p.type === kind).length}
              </button>
            ))}
          </div>
        </div>
        <p className="lakeIntro">
          A selection from {consultingProjects.length} client engagements at
          Deloitte and {codingProjects.length} software projects I’ve built or
          am working on.
        </p>
        <div className="projectGrid">
          {features.map(({ id, title, text, Art }) => {
            const project = subset.find((p) => p.id === id)
            return project?.href ? (
              <a key={id} href={project.href}>
                <div className="art">
                  <Art />
                </div>
                <h2>{title} ↗</h2>
                <p>{text}</p>
              </a>
            ) : null
          })}
        </div>
        <section id="index">
          <div className="headingLine">
            <h2>Project index</h2>
            <input
              type="search"
              placeholder="Search projects"
              aria-label="Search projects"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </div>
          <small role="status">
            {results.length} {results.length === 1 ? 'project' : 'projects'}
          </small>
          {results.map((p) => (
            <div className="projectRow" key={p.id}>
              {p.href ? (
                <a href={p.href}>{p.name} ↗</a>
              ) : (
                <strong>{p.name}</strong>
              )}
              <small>{p.meta}</small>
              <p>{p.detail}</p>
            </div>
          ))}
          {!results.length && (
            <p>No matches. Try another search or select All.</p>
          )}
        </section>
      </div>
    </div>
  )
}

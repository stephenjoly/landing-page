import { consultingProjects } from '../../projects/data'
import { software } from './software'
import { stories } from './stories'

export const projectRoot = '/lakeshore/work'

const consulting = consultingProjects.map((project) => ({
  slug: project.slug,
  name: project.shortTitle,
  kind: 'Consulting' as const,
  topic: project.category,
  meta: 'Deloitte Canada · ' + project.year,
  logo: project.logo,
  detail: [
    project.name,
    project.outcome,
    project.descriptor,
    stories.find((s) => s.slug === project.slug)?.title,
  ].join(' '),
}))
const tools = software.map((app) => ({
  slug: app.slug,
  name: app.name,
  kind: 'Software' as const,
  topic: app.topic,
  meta: app.medium + (app.inProgress ? ' · In progress' : ''),
  logo: app.logo,
  detail: [app.summary, app.note?.body, app.link?.label].join(' '),
}))
export type Project = (typeof consulting)[number] | (typeof tools)[number]

// Alternate the two lists at first so both kinds are visible before expanding.
export const catalogue: Project[] = Array.from(
  { length: Math.max(consulting.length, tools.length) },
  (_, i) => [consulting[i], tools[i]].filter(Boolean),
).flat()

export const studies = [
  ...consultingProjects.map((project) => ({
    slug: project.slug,
    title: project.shortTitle,
    lead: project.description,
    date: project.timeline
      .replace(/^My involvement: /, '')
      .replace(/ \(.*\)$/, '')
      .replace(/^(.+) – \1$/, '$1')
      .replace(/([A-Z][a-z]{2})[a-z]+/g, '$1')
      .replace(/ (\d{4}) – (\w+) \1$/, ' – $2 $1'),
    project,
    app: undefined,
  })),
  ...software.map((app) => ({
    slug: app.slug,
    title: app.name,
    lead: app.summary,
    date: '',
    project: undefined,
    app,
  })),
]

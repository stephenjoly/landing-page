import { codingProjects, consultingProjects } from '../../projects/data'
import { stories } from './stories'

const softwareFeature = 'social-knowledge'
export const projectRoot = '/lakeshore/work'

export const catalogue = [
  ...consultingProjects.map((project) => ({
    name: project.shortTitle,
    kind: 'Consulting' as const,
    topic: project.category,
    meta: project.year,
    href: projectRoot + '/' + project.slug,
    detail: [
      project.name,
      project.outcome,
      project.descriptor,
      stories.find((s) => s.slug === project.slug)?.title,
    ].join(' '),
  })),
  ...codingProjects.map((project) => ({
    name: project.name,
    kind: 'Software' as const,
    topic: project.link?.label ?? 'Personal project',
    meta: project.status === 'wip' ? 'In progress' : 'Software',
    href:
      project.name === 'Social Knowledge'
        ? projectRoot + '/' + softwareFeature
        : project.link?.href,
    detail: project.description,
  })),
]

export type Project = (typeof catalogue)[number]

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
    source: undefined,
  })),
  {
    slug: softwareFeature,
    title: 'Social Knowledge',
    lead: '',
    date: '',
    project: undefined,
    source: codingProjects.find((p) => p.name === 'Social Knowledge')?.link
      ?.href,
  },
]

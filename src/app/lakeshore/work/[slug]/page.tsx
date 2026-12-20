import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { ConsultingProject } from '../../../projects/data'
import { studies, projectRoot } from '../catalogue'
import { stories } from '../stories'

type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false

export function generateStaticParams() {
  return studies.map(({ slug }) => ({ slug }))
}

function getStudy(slug: string) {
  const entry = studies.find((s) => s.slug === slug)
  if (!entry) notFound()
  const feature = stories.find((s) => s.slug === slug)
  return {
    ...entry,
    feature,
    title: feature?.title ?? entry.title,
    description: feature?.lead ?? entry.lead,
  }
}

export async function generateMetadata({ params }: Props) {
  const { title, description } = getStudy((await params).slug)
  return { title: title + ' · Stephen Joly', description }
}

function ProjectNotes({ project }: { project: ConsultingProject }) {
  const [intro, ...details] = project.role
  const hasIntro = intro.endsWith(':')
  return (
    <>
      <h2>The brief</h2>
      <p>{project.context}</p>
      <h2>My contribution</h2>
      {hasIntro && <p>{intro}</p>}
      <ul>
        {(hasIntro ? details : project.role).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <h2>Outcome</h2>
      <p>{project.outcome}</p>
    </>
  )
}

export default async function CaseStudy({ params }: Props) {
  const { feature, project, title, description, source, date, slug } = getStudy(
    (await params).slug,
  )
  const next =
    stories[(stories.findIndex((s) => s.slug === slug) + 1) % stories.length]
  return (
    <article className="lakeInner workStudy">
      <div className="lakeWidth">
        <div className="studyRail">
          <Link href={projectRoot}>
            <span aria-hidden="true">←</span> Work
          </Link>
          <span>
            {project
              ? 'Deloitte Canada · ' + date
              : 'Personal project · Open source'}
          </span>
        </div>
        <header className="studyHead">
          <h1>{title}</h1>
          <p>{description}</p>
        </header>
        {feature && project && (
          <div className="art studyCover">
            <feature.Cover />
          </div>
        )}
        <div className="studyText">
          {feature ? (
            <feature.Story />
          ) : (
            project && <ProjectNotes project={project} />
          )}
          {source && (
            <a href={source} className="pill solid">
              View on GitHub <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
        <div className="continueStudy">
          <Link href={projectRoot + '/' + next.slug}>
            <div className="art">
              <next.Cover />
            </div>
            <div>
              <small>Read next</small>
              <h2>{next.title}</h2>
            </div>
            <span aria-hidden="true">→</span>
          </Link>
          <Link href={projectRoot + '#index'}>
            Project index <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </article>
  )
}

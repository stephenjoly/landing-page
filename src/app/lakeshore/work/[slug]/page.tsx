import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { ConsultingProject } from '../../../projects/data'
import { studies, projectRoot } from '../catalogue'
import { softwareStories, stories } from '../stories'
import { ToolFigure } from '../ToolFigures'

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
  const { feature, project, title, description, app, date, slug } = getStudy(
    (await params).slug,
  )
  const next =
    app && !feature
      ? softwareStories[0]
      : stories[
          (stories.findIndex((s) => s.slug === slug) + 1) % stories.length
        ]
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
              : app.medium +
                (app.inProgress ? ' · In progress' : ' · Personal project')}
          </span>
        </div>
        <header className="studyHead">
          {app && (
            <Image
              src={app.logo}
              className="studyLogo"
              alt=""
              width={64}
              height={64}
            />
          )}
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
          ) : project ? (
            <ProjectNotes project={project} />
          ) : (
            app.note && (
              <>
                <h2>{app.note.title}</h2>
                <p>{app.note.body}</p>
                <ToolFigure slug={app.slug} />
                <p>{app.note.example}</p>
              </>
            )
          )}
          {app?.link && (
            <a href={app.link.href} className="pill solid">
              {app.link.label === 'github.com'
                ? 'View on GitHub'
                : app.slug === 'pizza-calculator'
                  ? 'Open calculator'
                  : 'Visit project site'}{' '}
              <span aria-hidden="true">↗</span>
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

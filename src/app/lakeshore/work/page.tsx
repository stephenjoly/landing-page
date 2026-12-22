import Link from 'next/link'
import { catalogue, projectRoot, studies } from './catalogue'
import { Collection } from './Collection'
import { stories } from './stories'

export const metadata = {
  title: 'Work · Stephen Joly',
  description:
    'Case studies in workforce planning, applied AI and automation, alongside software by Stephen Joly.',
}

export default function Work() {
  const highlights = stories.map(
    ({ slug, title, summary, discipline, Cover }) => {
      const entry = studies.find((item) => item.slug === slug)!
      const kind = entry.project
        ? ('Consulting' as const)
        : ('Software' as const)
      return {
        slug,
        kind,
        card: (
          <Link
            href={projectRoot + '/' + slug}
            className="workFeature"
            aria-label={'Read ' + title}
          >
            <div className="art">
              <Cover />
            </div>
            <div className="storyLabel">
              <small>
                {discipline}
                {entry.project && ' · ' + entry.project.year}
                {entry.app?.inProgress && ' · In progress'}
              </small>
              <h2>{title}</h2>
              <p>{summary}</p>
              <span className="readStudy" aria-hidden="true">
                Read {entry.project ? 'case study' : 'project story'}{' '}
                <span>→</span>
              </span>
            </div>
          </Link>
        ),
      }
    },
  )
  return (
    <div className="lakeInner workPage">
      <Collection projects={catalogue} highlights={highlights} />
    </div>
  )
}

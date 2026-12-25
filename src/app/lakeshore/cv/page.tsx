import Image from 'next/image'
import Link from 'next/link'
import { Waterfront } from '../Lakeshore'
import { chapters, type Entry } from './chapters'
import { Contents } from './Contents'
import dayforce from '@/images/logos/dayforce.svg'
import agentnoon from '@/images/logos/agentnoon.svg'
import deloitte from '@/images/logos/deloitte.svg'
import './cv.css'

export const metadata = { title: 'CV · Stephen Joly' }
const logos: Record<string, string> = {
  Dayforce: dayforce,
  Agentnoon: agentnoon,
  'Deloitte Canada': deloitte,
}

function RecordLine({ entry }: { entry: Entry }) {
  const logo = logos[entry.title]
  return (
    <article id={entry.id} className={'cvEntry' + (logo ? ' hasLogo' : '')}>
      {logo && (
        <Image
          data-employer={entry.title}
          src={logo}
          width={58}
          height={58}
          alt=""
        />
      )}
      <div>
        <div className="entryHeading">
          <h3>{entry.title}</h3>
          {entry.dates && <span>{entry.dates}</span>}
        </div>
        {entry.role && <p className="cvRole">{entry.role}</p>}
        <p>{entry.text}</p>
        {entry.bullets && (
          <ul>
            {entry.bullets.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        )}
        {entry.positions?.map((position) => (
          <div key={position.title} className="cvPosition">
            <div className="entryHeading">
              <h4>{position.title}</h4>
              <span>{position.dates}</span>
            </div>
            <p>{position.text}</p>
          </div>
        ))}
        {entry.link && (
          <Link className="cvMore" href={entry.link.href}>
            {entry.link.label} <span aria-hidden="true">↗</span>
          </Link>
        )}
      </div>
    </article>
  )
}

export default function LakeshoreCV() {
  return (
    <div className="lakeInner lakeCV" id="overview">
      <div className="cvHeading">
        <p>Curriculum vitae</p>
        <h1 className="pageTitle">
          Stephen <em>Joly</em>
        </h1>
        <Waterfront />
      </div>
      <div className="lakeWidth cvFrame">
        <Contents
          chapters={chapters.map(({ id, title }) => ({
            id,
            title: title.split(' & community')[0].split(' & recognition')[0],
          }))}
        />
        <div className="cvText">
          <p className="cvPlace">Toronto, Canada</p>
          <p className="cvBio">
            I lead customer deployment for Strategic Workforce Planning at
            Dayforce. I joined through Agentnoon after six years in consulting
            at Deloitte Canada.
          </p>
          <div className="cvLinks">
            <a
              href="/files/Stephen%20Joly%20-%20Resume.pdf"
              className="pill solid"
              download
            >
              ↓ Résumé PDF
            </a>
            <a href="https://www.linkedin.com/in/stephenjoly/">
              LinkedIn <span aria-hidden="true">↗</span>
            </a>
          </div>
          {chapters.map(({ id, title, items }) => (
            <section
              key={id}
              id={id}
              className="cvChapter"
              aria-labelledby={id + '-heading'}
            >
              <h2 id={id + '-heading'}>{title}</h2>
              {items.map((item) => (
                <RecordLine key={item.title} entry={item} />
              ))}
            </section>
          ))}
          <div className="cvActions">
            <a
              href="/files/Stephen%20Joly%20-%20Resume.pdf"
              className="pill solid"
              download
            >
              ↓ One-page résumé
            </a>
            <Link href="/lakeshore/work">View work ↗</Link>
            <Link href="/lakeshore" className="pill frost">
              Back home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

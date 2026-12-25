import Image from 'next/image'
import Link from 'next/link'
import portrait from '@/images/portrait.jpg'
import { OffClock } from '../OffClock'
import './about.css'

export const metadata = { title: 'About · Stephen Joly' }

export default function AboutPage() {
  return (
    <article className="lakeInner lakeAbout">
      <div className="aboutPortrait">
        <Image
          src={portrait}
          alt="Portrait of Stephen Joly"
          sizes="(max-width: 640px) 120px, 144px"
          loading="eager"
        />
      </div>
      <h1>
        Hi, I’m <em>Stephen.</em>
      </h1>
      <div className="aboutStory">
        <p>
          As a kid, I opened every drawer in the house just to see what was
          inside. My aunt, a chemistry professor, gave me test tubes and food
          colouring. I’d spend hours mixing colours.
        </p>
        <p>
          I live in Toronto and lead customer deployment at Dayforce. When a
          team is planning for next year, I help them figure out which skills
          they can build in-house and where they need to hire.
        </p>
        <p>
          I still tinker. Sometimes that means writing a small app for my home
          lab. Sometimes it means figuring out why the 3D printer did{' '}
          <em>that.</em>
        </p>
      </div>
      <div className="heroActions">
        <Link href="/lakeshore/cv" className="pill solid">
          View my CV <span aria-hidden="true">↗</span>
        </Link>
        <OffClock />
      </div>
    </article>
  )
}

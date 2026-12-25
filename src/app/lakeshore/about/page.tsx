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
          I lead customer deployment for Strategic Workforce Planning at
          Dayforce. I enjoy working directly with customers, understanding how
          their businesses operate and figuring out how to make software work
          for them.
        </p>
        <p>
          I joined Agentnoon (YC W22) to work with enterprise customers
          including Nestlé, Xerox, FIFA and Kenvue on workforce planning and
          organizational design. When Dayforce acquired us, I took on the
          challenge of building our deployment function within a much larger
          organization.
        </p>
        <p>
          I lead customer deployment, product and engineering operations. I stay
          close to customers, shape what we build and work alongside engineering
          to ship it. I wrote our deployment playbook, co-developed our
          implementation training and continue to personally lead some of our
          largest Fortune 500 deployments.
        </p>
        <p>
          Before Agentnoon, I spent six years at Deloitte across workforce
          transformation, operational resilience and the Office of Generative
          AI. Along the way, I built tools in Python, Power BI and VBA to
          automate the work I kept finding myself doing manually.
        </p>
        <p>
          I’m particularly interested in applied AI, early-stage companies and
          the intersection of product, engineering and customer experience. I’m
          a chemical engineer by training, and that still shapes how I approach
          problems — understand the system, identify the constraint and build a
          practical solution.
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

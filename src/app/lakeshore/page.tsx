import Image from 'next/image'
import Link from 'next/link'
import { codingProjects, consultingProjects } from '../projects/data'
import { Waterfront, LightPicker } from './Lakeshore'
import { SolarClock } from './SolarClock'
import { OffClock } from './OffClock'
import { MatchArt } from './Art'
import { SoftwarePicker } from './SoftwarePicker'
import { softwareStories } from './work/stories'
import { ActivityStrip } from './Activity'
import { getActivity } from './activity-data'
import dayforce from '@/images/logos/dayforce.svg'
import agentnoon from '@/images/logos/agentnoon.svg'
import deloitte from '@/images/logos/deloitte.svg'

const roles = [
  {
    name: 'Dayforce',
    role: 'Manager, Customer Deployment',
    time: 'Nov 2025 – Present',
    logo: dayforce,
  },
  {
    name: 'Agentnoon',
    role: 'AI Product Manager',
    time: 'Sep – Oct 2025',
    logo: agentnoon,
  },
  {
    name: 'Deloitte Canada',
    role: 'Business Analyst to Senior Consultant',
    time: '2018 – 2025',
    logo: deloitte,
  },
]
export default function LakeshoreHome() {
  return (
    <>
      <section className="lakeHero">
        <div className="lakeLead">
          <SolarClock />
          <div className="heroCopy">
            <h1>
              Stephen <em>Joly</em>
            </h1>
            <p>
              I lead customer deployment at Dayforce.
              <br />I help teams decide when to hire and which skills to build.
            </p>
          </div>
          <div className="heroActions">
            <Link href="/lakeshore/work" className="pill solid">
              Explore my work <span aria-hidden="true">›</span>
            </Link>
            <OffClock />
          </div>
        </div>
        <Waterfront animated />
        <LightPicker />
      </section>
      <div className="lakeWidth">
        <section className="selectedWork">
          <div className="headingLine">
            <h2>Selected work</h2>
            <Link href="/lakeshore/work">
              All {codingProjects.length + consultingProjects.length} projects
              ↗
            </Link>
          </div>
          <Link
            className="lakeStory"
            href="/lakeshore/work/job-architecture-total-rewards"
          >
            <div className="art">
              <MatchArt />
            </div>
            <div>
              <small>Deloitte Canada · 2024–25</small>
              <h3>Matching jobs across employers</h3>
              <p>
                Before union talks, I built an AI tool that matched roles with
                90% accuracy and saved the client over $17,000.
              </p>
            </div>
            <span>↗</span>
          </Link>
          <SoftwarePicker
            items={softwareStories.map(
              ({ label, logo, title, slug, summary, Cover }) => ({
                label,
                icon: <Image src={logo} width={22} height={22} alt="" />,
                story: (
                  <Link className="lakeStory" href={'/lakeshore/work/' + slug}>
                    <div className="art">
                      <Cover />
                    </div>
                    <div>
                      <small>Software</small>
                      <h3>{title}</h3>
                      <p>{summary}</p>
                    </div>
                    <span aria-hidden="true">↗</span>
                  </Link>
                ),
              }),
            )}
          />
        </section>
        <ActivityStrip data={getActivity()} />
        <div className="lakePair">
          <section>
            <h2>Writing &amp; speaking</h2>
            <Link href="/lakeshore/cv#dayforce-discover">
              <h3>Dayforce Discover · Las Vegas</h3>
              <p>
                I led an hour-long session on how HR teams plan for the skills
                they’ll need. It drew 145 registrations.
              </p>
            </Link>
            <Link href="/articles/what-i-learned-from-the-2025-caribbean-canada-leader-dialogue">
              <h3>
                What I learned from the 2025 Caribbean Canada Leader Dialogue ↗
              </h3>
              <p>
                How working with leaders from Canada and the Caribbean changed
                the way I lead a team.
              </p>
            </Link>
          </section>
          <section>
            <h2>Experience</h2>
            {roles.map((job) => (
              <div className="lakeRole" key={job.name}>
                <Image
                  data-employer={job.name}
                  src={job.logo}
                  width={40}
                  height={40}
                  alt=""
                />
                <div>
                  <strong>{job.name}</strong>
                  <small>{job.time}</small>
                  <p>{job.role}</p>
                </div>
              </div>
            ))}
            <div className="resumeActions">
              <a
                download
                href="/files/Stephen%20Joly%20-%20Resume.pdf"
                className="pill solid"
              >
                ↓ Download redacted résumé
              </a>
              <Link href="/lakeshore/cv" className="pill frost">
                View full CV ↗
              </Link>
            </div>
          </section>
        </div>
      </div>
    </>
  )
}

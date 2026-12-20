import Image from 'next/image'
import inbox from '@/images/work/social-knowledge.png'
import { AirportArt, LibraryArt, MatchArt, ReportArt } from '../Art'
import { ReportTime } from './ReportTime'

function Airport() {
  return (
    <>
      <h2>Who keeps the airport running?</h2>
      <p>
        Passenger numbers were rising again. The airport had lost capacity
        during the pandemic, and now it had a major expansion to deliver. Some
        of the same skills would be needed to keep the airport operating and to
        modernize it.
      </p>
      <p>
        Teams had already identified gaps in workshops. My job was to help the
        airport decide which ones to tackle first, then work out where those
        skills could come from.
      </p>

      <h2>Three questions for each gap</h2>
      <ol className="studySteps">
        <li>
          <h3>What’s missing?</h3>I brought workshop findings together in Power
          Query and Power Pivot. That gave the planning team one view of skill
          gaps across the airport.
        </li>
        <li>
          <h3>Where are we most exposed?</h3>I built a risk model using the
          airport’s HR records. I defined criteria for flagging roles and skills
          that put the organization at risk.
        </li>
        <li>
          <h3>Can we develop the skill here?</h3>I built a decision matrix in
          Excel so planners could assess each gap individually and weigh
          training staff against bringing in outside expertise.
        </li>
      </ol>

      <h2>A tool other teams could use</h2>
      <p>
        Other Deloitte teams used my decision matrix on multiple engagements.
        They could bring their own list of skills and use the same process to
        weigh training against hiring.
      </p>
    </>
  )
}

function Matching() {
  return (
    <>
      <h2>Which jobs are comparable?</h2>
      <p>
        A Canadian public safety organization was preparing to negotiate with
        three unionized workforces. Before it could compare salaries, benefits
        and premiums, it needed a consistent way to match its jobs with roles at
        other employers.
      </p>
      <h2>Making the comparisons consistent</h2>
      <p>
        I standardized the way we mapped jobs, then wrote a Python script that
        used generative AI to automate the manual matching step. The tool
        matched jobs with 90% accuracy. We measured a 99% efficiency gain on
        that step.
      </p>
      <p>
        A job match answered only part of the pay question. I reviewed 18
        collective agreements across six peer organizations to compare
        allowances and premiums. I checked the figures with subject matter
        experts and turned the findings into recommendations for the client.
      </p>
      <h2>What the tool saved</h2>
      <p>
        Automating the matching step saved over $17,000, or 5% of the project
        budget. I also built a separate Python model to help design a salary
        structure around the client’s incentive goals.
      </p>
      <p className="studyNote">
        Compared with the previous method, we projected $400,000 in annual
        efficiency gains. That estimate is separate from the project savings.
      </p>
    </>
  )
}

function Reporting() {
  return (
    <>
      <h2>Two hours before the first question</h2>
      <p>
        A sales team wanted a regular view of the opportunities in its pipeline.
        Each time it needed a report, someone spent two hours processing data
        from the customer relationship management system.
      </p>
      <p>
        I worked with leadership to define what they needed to see. The same
        data had two audiences. Executives wanted a prepared report, while the
        wider team needed to explore the pipeline themselves.
      </p>
      <h2>One script for both audiences</h2>
      <p>
        I wrote a Python script that extracted the pipeline information,
        prepared the executive reports and refreshed the data feeding the
        dashboards. The processing step ran in 15 seconds.
      </p>
      <ReportTime />
      <h2>After the report went out</h2>
      <p>
        I used Power Query and Power BI to give the broader team its own view of
        the opportunities. When a new question came up, they could explore the
        underlying pipeline directly.
      </p>
    </>
  )
}

function Library() {
  return (
    <>
      <h2>A phrase was all I had</h2>
      <p>
        I’d save a useful clip and forget who posted it. A few weeks later I
        could still remember a phrase from the video. I wanted that to be enough
        to find it again.
      </p>
      <h2>From a link to a transcript</h2>
      <p>
        I built a private archive that I can send a link to from my browser or
        the share sheet on my phone. For supported Facebook and Instagram
        videos, it keeps the original clip and creator alongside a transcript
        and a summary.
      </p>
      <figure className="archiveFigure">
        <a
          href={inbox.src}
          target="_blank"
          rel="noopener"
          aria-label="Open the full-size inbox image in a new tab"
        >
          <Image
            src={inbox}
            alt="Social Knowledge inbox with sample saved clips, search and topic filters"
            sizes="(max-width: 680px) 95vw, 636px"
          />
        </a>
        <figcaption>
          The Social Knowledge inbox with sample clips. Select the image to
          enlarge it.
        </figcaption>
      </figure>
      <h2>Following an answer back to its source</h2>
      <p>
        I can search for the words I remember or ask a question across my
        archive. Citations take me back to the saved notes so I can check the
        answer against the original. I can also export the notes to Obsidian.
      </p>
      <p>
        I run it on my own hardware. The code is open source, so anyone can set
        up a separate library of their own.
      </p>
    </>
  )
}

// These four lead the collection. Other consulting pages read the original
// project records directly. Keep narrative and project details on the server.
export const stories = [
  {
    slug: 'airport-workforce-readiness',
    title: 'Staffing an airport expansion',
    discipline: 'Workforce planning',
    summary:
      'I helped an airport decide which skills to develop in-house and where to hire as it prepared to expand.',
    lead: 'I built a decision tool to help an airport weigh training against hiring. Other Deloitte teams went on to use it with their own clients.',
    Cover: AirportArt,
    Story: Airport,
  },
  {
    slug: 'job-architecture-total-rewards',
    title: 'Matching jobs across employers',
    discipline: 'Applied AI',
    summary:
      'Before union talks, I automated job matching with 90% accuracy and saved over $17,000.',
    lead: 'I built an AI tool to match roles across employers before union negotiations. It saved over $17,000 on one engagement.',
    Cover: MatchArt,
    Story: Matching,
  },
  {
    slug: 'crm-reporting-automation',
    title: 'Two hours of prep in 15 seconds',
    discipline: 'Reporting automation',
    summary:
      'I automated a recurring sales report and gave the team a way to explore the pipeline on their own.',
    lead: 'I automated the data processing behind a recurring sales report and built a dashboard the whole team could use.',
    Cover: ReportArt,
    Story: Reporting,
  },
  {
    slug: 'social-knowledge',
    title: 'Social Knowledge',
    discipline: 'Open-source software',
    summary:
      'A private video archive that lets me find a clip from a few words I remember hearing.',
    lead: 'I built a searchable home for the videos I save, so I can find a clip by remembering a few words from it.',
    Cover: LibraryArt,
    Story: Library,
  },
] as const

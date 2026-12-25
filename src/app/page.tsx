import Image, { type ImageProps } from 'next/image'
import Link from '@/components/ClassicLink'
import clsx from 'clsx'

import { Button } from '@/components/Button'
import { Card } from '@/components/Card'
import { ConsultingProjectsCarousel } from '@/components/ConsultingProjectsCarousel'
import { Container } from '@/components/Container'
import {
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  XIcon,
} from '@/components/SocialIcons'
import {
  type CodingProject,
  type ConsultingProject,
  codingProjects,
  consultingProjects,
} from '@/app/projects/data'
import logoDeloitte from '@/images/logos/deloitte.svg'
import logoAgentnoon from '@/images/logos/agentnoon.svg'
import logoDayforce from '@/images/logos/dayforce.svg'
import image1 from '@/images/photos/image-1.jpg'
import image2 from '@/images/photos/image-2.jpg'
import image3 from '@/images/photos/image-3.jpg'
import image4 from '@/images/photos/image-4.jpeg'
import image5 from '@/images/photos/image-5.jpg'
import { type ArticleWithSlug, getAllArticles } from '@/lib/articles'
import { formatDate } from '@/lib/formatDate'
import { pageMetadata, siteDescription } from '@/lib/site'

function MailIcon(props: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M2.75 7.75a3 3 0 0 1 3-3h12.5a3 3 0 0 1 3 3v8.5a3 3 0 0 1-3 3H5.75a3 3 0 0 1-3-3v-8.5Z"
        className="fill-zinc-100 stroke-zinc-400 dark:fill-zinc-100/10 dark:stroke-zinc-500"
      />
      <path
        d="m4 6 6.024 5.479a2.915 2.915 0 0 0 3.952 0L20 6"
        className="stroke-zinc-400 dark:stroke-zinc-500"
      />
    </svg>
  )
}

function BriefcaseIcon(props: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path
        d="M2.75 9.75a3 3 0 0 1 3-3h12.5a3 3 0 0 1 3 3v8.5a3 3 0 0 1-3 3H5.75a3 3 0 0 1-3-3v-8.5Z"
        className="fill-zinc-100 stroke-zinc-400 dark:fill-zinc-100/10 dark:stroke-zinc-500"
      />
      <path
        d="M3 14.25h6.249c.484 0 .952-.002 1.316.319l.777.682a.996.996 0 0 0 1.316 0l.777-.682c.364-.32.832-.319 1.316-.319H21M8.75 6.5V4.75a2 2 0 0 1 2-2h2.5a2 2 0 0 1 2 2V6.5"
        className="stroke-zinc-400 dark:stroke-zinc-500"
      />
    </svg>
  )
}

function ArrowDownIcon(props: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" {...props}>
      <path
        d="M4.75 8.75 8 12.25m0 0 3.25-3.5M8 12.25v-8.5"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function LinkIcon(props: React.ComponentPropsWithoutRef<'svg'>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        d="M15.712 11.823a.75.75 0 1 0 1.06 1.06l-1.06-1.06Zm-4.95 1.768a.75.75 0 0 0 1.06-1.06l-1.06 1.06Zm-2.475-1.414a.75.75 0 1 0-1.06-1.06l1.06 1.06Zm4.95-1.768a.75.75 0 1 0-1.06 1.06l1.06-1.06Zm3.359.53-.884.884 1.06 1.06.885-.883-1.061-1.06Zm-4.95-2.12 1.414-1.415L12 6.344l-1.415 1.413 1.061 1.061Zm0 3.535a2.5 2.5 0 0 1 0-3.536l-1.06-1.06a4 4 0 0 0 0 5.656l1.06-1.06Zm4.95-4.95a2.5 2.5 0 0 1 0 3.535L17.656 12a4 4 0 0 0 0-5.657l-1.06 1.06Zm1.06-1.06a4 4 0 0 0-5.656 0l1.06 1.06a2.5 2.5 0 0 1 3.536 0l1.06-1.06Zm-7.07 7.07.176.177 1.06-1.06-.176-.177-1.06 1.06Zm-3.183-.353.884-.884-1.06-1.06-.884.883 1.06 1.06Zm4.95 2.121-1.414 1.414 1.06 1.06 1.415-1.413-1.06-1.061Zm0-3.536a2.5 2.5 0 0 1 0 3.536l1.06 1.06a4 4 0 0 0 0-5.656l-1.06 1.06Zm-4.95 4.95a2.5 2.5 0 0 1 0-3.535L6.344 12a4 4 0 0 0 0 5.656l1.06-1.06Zm-1.06 1.06a4 4 0 0 0 5.657 0l-1.061-1.06a2.5 2.5 0 0 1-3.535 0l-1.061 1.06Zm7.07-7.07-.176-.177-1.06 1.06.176.178 1.06-1.061Z"
        fill="currentColor"
      />
    </svg>
  )
}

function SectionHeading({
  as: Component = 'h3',
  id,
  title,
  href,
  linkLabel,
}: {
  as?: 'h2' | 'h3'
  id: string
  title: string
  href: string
  linkLabel: string
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
      <Component
        id={id}
        className="text-sm font-semibold text-zinc-900 dark:text-zinc-100"
      >
        {title}
      </Component>
      <Link
        href={href}
        className="text-sm font-medium text-teal-600 transition hover:text-teal-700 dark:text-teal-400 dark:hover:text-teal-300"
      >
        {linkLabel} <span aria-hidden="true">→</span>
      </Link>
    </div>
  )
}

function FeaturedCodingProject({ project }: { project: CodingProject }) {
  return (
    <Card as="li">
      <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-md ring-1 shadow-zinc-800/5 ring-zinc-900/5 dark:border dark:border-zinc-700/50 dark:bg-zinc-800 dark:ring-0">
        <Image src={project.logo} alt="" className="h-8 w-8" unoptimized />
      </div>
      <h4 className="mt-6 text-base font-semibold text-zinc-800 dark:text-zinc-100">
        {project.link ? (
          <Card.Link
            href={project.link.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            {project.name}
            <span className="sr-only"> (opens in a new tab)</span>
          </Card.Link>
        ) : (
          project.name
        )}
      </h4>
      <Card.Description>
        {project.homeSummary ?? project.description}
      </Card.Description>
      {project.link ? <Card.Cta>View on {project.link.label}</Card.Cta> : null}
    </Card>
  )
}

function FeaturedConsultingProject({
  project,
}: {
  project: ConsultingProject
}) {
  return (
    // Mirrors the featured cards on the Projects page. Slides share a height,
    // so the call to action sits on one line across the visible cards.
    <Card as="article" className="w-full">
      <div className="flex w-full items-center gap-3">
        <div className="relative z-10 flex h-12 w-12 flex-none items-center justify-center rounded-full bg-white shadow-md ring-1 shadow-zinc-800/5 ring-zinc-900/5 dark:border dark:border-zinc-700/50 dark:bg-zinc-800 dark:ring-0">
          <Image
            src={project.logo}
            alt=""
            className="h-8 w-8 object-contain"
            unoptimized
          />
        </div>
        <h4 className="text-base font-semibold text-zinc-800 dark:text-zinc-100">
          <Card.Link
            href={`/projects?tab=consulting&case=${project.slug}`}
            data-home-project={project.slug}
          >
            {project.shortTitle}
          </Card.Link>
        </h4>
      </div>
      <p className="relative z-10 mt-4 text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {project.descriptor}
        <span aria-hidden="true" className="mx-1.5">
          ·
        </span>
        <span className="whitespace-nowrap">{project.year}</span>
      </p>
      <Card.Description>
        {project.homeSummary ?? project.outcome}
      </Card.Description>
      <p
        aria-hidden="true"
        className="relative z-10 mt-auto flex pt-4 text-sm font-medium text-zinc-400 transition group-hover:text-teal-500 dark:text-zinc-200"
      >
        <LinkIcon className="h-6 w-6 flex-none" />
        <span className="ml-2">View project</span>
      </p>
    </Card>
  )
}

function SelectedWork() {
  let featuredCoding = codingProjects.filter((project) => project.homeFeatured)
  let featuredConsulting = consultingProjects.filter(
    (project) => project.featured,
  )

  return (
    <section aria-labelledby="selected-work-title">
      <div className="max-w-2xl">
        <h2
          id="selected-work-title"
          className="text-2xl font-bold tracking-tight text-zinc-800 sm:text-3xl dark:text-zinc-100"
        >
          Selected work
        </h2>
        <p className="mt-4 text-base text-zinc-600 dark:text-zinc-400">
          A few things I&apos;ve built on my own time, and client work I&apos;ve
          helped deliver.
        </p>
      </div>

      <section aria-labelledby="selected-coding-title" className="mt-12">
        <SectionHeading
          id="selected-coding-title"
          title="Coding projects"
          href="/projects?tab=coding"
          linkLabel="All coding projects"
        />
        <ul
          role="list"
          className="mt-12 grid grid-cols-1 gap-x-12 gap-y-16 sm:grid-cols-2 lg:grid-cols-3"
        >
          {featuredCoding.map((project) => (
            <FeaturedCodingProject key={project.name} project={project} />
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="selected-consulting-title"
        className="mt-20 border-t border-zinc-100 pt-12 dark:border-zinc-700/40"
      >
        <SectionHeading
          id="selected-consulting-title"
          title="Consulting projects"
          href="/projects?tab=consulting"
          linkLabel="All consulting projects"
        />
        <div className="mt-12">
          <ConsultingProjectsCarousel
            label="Featured consulting projects"
            projects={featuredConsulting}
          >
            {featuredConsulting.map((project) => (
              <FeaturedConsultingProject key={project.slug} project={project} />
            ))}
          </ConsultingProjectsCarousel>
        </div>
      </section>
    </section>
  )
}

function Article({ article }: { article: ArticleWithSlug }) {
  return (
    <Card as="article">
      <Card.Title href={`/articles/${article.slug}`}>
        {article.title}
      </Card.Title>
      <Card.Eyebrow as="time" dateTime={article.date} decorate>
        {formatDate(article.date)}
      </Card.Eyebrow>
      <Card.Description>{article.description}</Card.Description>
      <Card.Cta>Read article</Card.Cta>
    </Card>
  )
}

function SocialLink({
  icon: Icon,
  ...props
}: React.ComponentPropsWithoutRef<typeof Link> & {
  icon: React.ComponentType<{ className?: string }>
}) {
  return (
    <Link
      className="group -m-1 p-1"
      // target="_blank" // Add this attribute
      // rel="noopener noreferrer" // It's a good practice to add this for security reasons
      {...props}
    >
      <Icon className="h-6 w-6 fill-zinc-500 transition group-hover:fill-zinc-600 dark:fill-zinc-400 dark:group-hover:fill-zinc-300" />
    </Link>
  )
}

function Newsletter() {
  return (
    <form
      action="/thank-you"
      className="rounded-2xl border border-zinc-100 p-6 dark:border-zinc-700/40"
    >
      <h2 className="flex text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        <MailIcon className="h-6 w-6 flex-none" />
        <span className="ml-3">Stay up to date</span>
      </h2>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Get notified when I publish something new, and unsubscribe at any time.
      </p>
      <div className="mt-6 flex items-center">
        <span className="flex min-w-0 flex-auto p-px">
          <input
            type="email"
            placeholder="Email address"
            aria-label="Email address"
            required
            className="w-full appearance-none rounded-[calc(var(--radius-md)-1px)] bg-white px-3 py-[calc(--spacing(2)-1px)] shadow-md shadow-zinc-800/5 outline outline-zinc-900/10 placeholder:text-zinc-400 focus:ring-4 focus:ring-teal-500/10 focus:outline-teal-500 sm:text-sm dark:bg-zinc-700/[0.15] dark:text-zinc-200 dark:outline-zinc-700 dark:placeholder:text-zinc-500 dark:focus:ring-teal-400/10 dark:focus:outline-teal-400"
          />
        </span>
        <Button type="submit" className="ml-4 flex-none">
          Join
        </Button>
      </div>
    </form>
  )
}

interface Role {
  company: string
  title: string
  logo: ImageProps['src']
  start: string | { label: string; dateTime: string }
  end: string | { label: string; dateTime: string }
}

function Role({ role }: { role: Role }) {
  let startLabel =
    typeof role.start === 'string' ? role.start : role.start.label
  let startDate =
    typeof role.start === 'string' ? role.start : role.start.dateTime

  let endLabel = typeof role.end === 'string' ? role.end : role.end.label
  let endDate = typeof role.end === 'string' ? role.end : role.end.dateTime
  let showRange = startLabel !== endLabel || startDate !== endDate

  return (
    <li className="flex gap-4">
      <div className="relative mt-1 flex h-10 w-10 flex-none items-center justify-center rounded-full shadow-md ring-1 shadow-zinc-800/5 ring-zinc-900/5 dark:border dark:border-zinc-700/50 dark:bg-zinc-800 dark:ring-0">
        <Image src={role.logo} alt="" className="h-7 w-7" unoptimized />
      </div>
      <dl className="flex flex-auto flex-wrap gap-x-2">
        <dt className="sr-only">Company</dt>
        <dd className="w-full flex-none text-sm font-medium text-zinc-900 dark:text-zinc-100">
          {role.company}
        </dd>
        <dt className="sr-only">Role</dt>
        <dd className="text-xs text-zinc-500 dark:text-zinc-400">
          {role.title}
        </dd>
        <dt className="sr-only">Date</dt>
        <dd
          className="ml-auto text-xs text-zinc-400 dark:text-zinc-500"
          aria-label={`${startLabel} until ${endLabel}`}
        >
          {showRange ? (
            <>
              <time dateTime={startDate}>{startLabel}</time>{' '}
              <span aria-hidden="true">—</span>{' '}
              <time dateTime={endDate}>{endLabel}</time>
            </>
          ) : (
            <time dateTime={startDate}>{startLabel}</time>
          )}
        </dd>
      </dl>
    </li>
  )
}

function Resume() {
  let resume: Array<Role> = [
    {
      company: 'Dayforce, Strategic Workforce Planning',
      title: 'Manager, Customer Deployment',
      logo: logoDayforce,
      start: { label: 'Nov 2025', dateTime: '2025-11' },
      end: {
        label: 'Present',
        dateTime: new Date().toISOString().slice(0, 7),
      },
    },
    {
      company: 'Agentnoon, Customer Deployment',
      title: 'AI Product Manager',
      logo: logoAgentnoon,
      start: { label: 'Sept 2025', dateTime: '2025-09' },
      end: { label: 'Oct 2025', dateTime: '2025-10' },
    },
    {
      company: 'Deloitte Canada',
      title: 'Business Analyst to Senior Consultant',
      logo: logoDeloitte,
      start: { label: '2018', dateTime: '2018-09' },
      end: { label: '2025', dateTime: '2025-08' },
    },
  ]

  return (
    <div className="rounded-2xl border border-zinc-100 p-6 dark:border-zinc-700/40">
      <h2 className="flex text-sm font-semibold text-zinc-900 dark:text-zinc-100">
        <BriefcaseIcon className="h-6 w-6 flex-none" />
        <span className="ml-3">Work</span>
      </h2>
      <ol className="mt-6 space-y-4">
        {resume.map((role, roleIndex) => (
          <Role key={roleIndex} role={role} />
        ))}
      </ol>
      <div className="mt-6 space-y-3 border-t border-zinc-100 pt-5 text-sm text-zinc-600 dark:border-zinc-700/40 dark:text-zinc-400">
        <p>
          I joined Dayforce through Agentnoon, a Y Combinator-backed workforce
          planning startup that Dayforce acquired.
        </p>
        <p>
          Before that, I spent six years at Deloitte advising clients on
          regulatory risk, operational resilience, and workforce strategy, then
          moved into the Office of Generative AI. My full history is in my
          resume.
        </p>
      </div>
      <Button
        href="/files/Stephen Joly - Resume.pdf"
        variant="secondary"
        className="group mt-6 w-full"
        download
      >
        Download Resume
        <ArrowDownIcon className="h-4 w-4 stroke-zinc-400 transition group-active:stroke-zinc-600 dark:group-hover:stroke-zinc-50 dark:group-active:stroke-zinc-50" />
      </Button>
    </div>
  )
}

function Photos() {
  let rotations = ['rotate-2', '-rotate-2', 'rotate-2', 'rotate-2', '-rotate-2']
  let alts = [
    'Four skiers in helmets and goggles posing on a snowy slope',
    'A home lab rack of mini PCs, a network switch, and a multi-bay storage unit on wooden shelves',
    'A red dirt trail lined with hydrangeas through a lush green forest',
    'A cyclist lifting a road bike overhead in front of an event banner',
    'A turquoise cove with a small beach beneath tall limestone cliffs',
  ]

  return (
    <div className="mt-16 sm:mt-20">
      <div className="-my-4 flex justify-center gap-5 overflow-hidden py-4 sm:gap-8">
        {[image1, image2, image3, image4, image5].map((image, imageIndex) => (
          <div
            key={image.src}
            className={clsx(
              'relative aspect-9/10 w-44 flex-none overflow-hidden rounded-xl bg-zinc-100 sm:w-72 sm:rounded-2xl dark:bg-zinc-800',
              rotations[imageIndex % rotations.length],
            )}
          >
            <Image
              src={image}
              alt={alts[imageIndex]}
              sizes="(min-width: 640px) 18rem, 11rem"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  )
}

export const metadata = pageMetadata({
  description: siteDescription,
  path: '/',
})

export default async function Home() {
  let articles = (await getAllArticles()).slice(0, 3)

  return (
    <>
      <Container className="mt-9">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-800 sm:text-5xl dark:text-zinc-100">
            Product-minded builder focused on customers, clarity, and
            execution.
          </h1>
          <p className="mt-6 text-base text-zinc-600 dark:text-zinc-400">
            I’m Stephen, an engineer and technologist based in Toronto. I lead
            customer deployment for Strategic Workforce Planning at Dayforce and
            spend my time building tools, systems, and ideas that help people
            solve real-world problems. I&apos;m also an avid homelabber,
            photographer, and traveller.
          </p>
          <div className="mt-6 flex gap-6">
            <SocialLink
              href="https://x.com/stephenjoly"
              aria-label="Follow on X"
              icon={XIcon}
            />
            <SocialLink
              href="https://www.instagram.com/stephenjoly/"
              aria-label="Follow on Instagram"
              icon={InstagramIcon}
            />
            <SocialLink
              href="https://github.com/stephenjoly"
              aria-label="Follow on GitHub"
              icon={GitHubIcon}
            />
            <SocialLink
              href="https://www.linkedin.com/in/stephenjoly/"
              aria-label="Follow on LinkedIn"
              icon={LinkedInIcon}
            />
          </div>
        </div>
      </Container>
      <Photos />
      <Container className="mt-24 md:mt-28">
        <SelectedWork />
      </Container>
      <Container className="mt-24 md:mt-28">
        <div className="mx-auto grid max-w-xl grid-cols-1 gap-y-20 lg:max-w-none lg:grid-cols-[minmax(0,0.95fr)_minmax(27rem,1.05fr)] xl:grid-cols-[minmax(0,0.9fr)_minmax(28rem,1.1fr)]">
          <section aria-labelledby="recent-writing-title">
            <SectionHeading
              as="h2"
              id="recent-writing-title"
              title="Recent writing"
              href="/articles"
              linkLabel="All articles"
            />
            <div className="mt-12 flex flex-col gap-16">
              {articles.map((article) => (
                <Article key={article.slug} article={article} />
              ))}
            </div>
          </section>
          <div className="space-y-10 lg:pl-12 xl:pl-14">
            {/* <Newsletter /> */}
            <Resume />
          </div>
        </div>
      </Container>
    </>
  )
}

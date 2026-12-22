'use client'

import {
  ViewTransition,
  createContext,
  useCallback,
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useContext,
  useMemo,
  type ReactNode,
} from 'react'
import { usePathname } from 'next/navigation'
import Link, { useLinkStatus } from 'next/link'
import {
  lights,
  sceneSun,
  torontoDay,
  presetSun,
  type Light,
  type Choice,
  type Sun,
} from './solar'
import { mountWaterfront } from './waterfront'
import { createTwilight, paletteKeys } from './twilight'
import { socialProfiles } from '@/lib/socialProfiles'
import { HistoryIcon } from '@/components/SiteHistory'
import { siteHistory } from '@/lib/siteHistory'

const choices: Choice[] = ['auto', ...lights]
const labels = {
  auto: 'Live',
  sunrise: 'Sunrise',
  daylight: 'Noon',
  sunset: 'Sunset',
  night: 'Night',
}
const storeKey = 'lakeshore.light'
type Lighting = {
  attach: (engine: ReturnType<typeof mountWaterfront> | null) => void
  follow: (draw: (pose: Sun, edge: number) => void) => (() => void) | undefined
  now: number | null
  choice: Choice | null
  sun: Sun | null
  light: Light
  select: (p: Choice) => void
  explore: (p: Sun | null, glide?: boolean) => void
}
const Context = createContext<Lighting | null>(null)
export function useLight() {
  const state = useContext(Context)
  if (!state) throw Error('Lighting must be inside Lakeshore')
  return state
}

export function Waterfront({ animated = false }: { animated?: boolean }) {
  const { attach } = useLight()
  const canvas = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    if (!canvas.current) return
    const renderer = mountWaterfront(canvas.current, animated)
    attach(renderer)
    return () => {
      renderer.destroy()
      attach(null)
    }
  }, [animated, attach])
  return (
    <div className="waterline">
      <canvas
        className="waterfront"
        role="img"
        aria-label="Toronto skyline across Lake Ontario"
        width={2880}
        height={716}
        ref={canvas}
      />
    </div>
  )
}

export function LightPicker() {
  const { select, choice } = useLight()
  return (
    <div className="picker frost" role="group" aria-label="Toronto lighting">
      {choices.map((key) => (
        <button
          type="button"
          key={key}
          title={labels[key]}
          data-choice={key}
          aria-label={labels[key]}
          aria-pressed={key === choice}
          onClick={() => select(key)}
        >
          {key === 'auto' ? 'Live' : <span />}
        </button>
      ))}
    </div>
  )
}

function LightingMenu() {
  const { light } = useLight()
  const menu = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    const dismiss = (e: PointerEvent) => {
      if (menu.current && !menu.current.contains(e.target as Node))
        menu.current.open = false
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [])
  return (
    <details
      className="lightMenu"
      ref={menu}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.currentTarget.open = false
          e.currentTarget.querySelector('summary')?.focus()
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget))
          e.currentTarget.open = false
      }}
    >
      <summary aria-label="Choose lighting">
        {light === 'night' ? '☾' : '☼'}
      </summary>
      <LightPicker />
    </details>
  )
}

const nav = [
  ['Home', ''],
  ['About', '/about'],
  ['Work', '/work'],
  ['Lately', '/lately'],
  ['CV', '/cv'],
]

// A pending Link can move the glass before its page finishes loading.
// aria-current always describes the page that has actually opened.
function NavPill({ sync }: { sync: () => void }) {
  const { pending } = useLinkStatus()
  useLayoutEffect(sync, [pending, sync])
  return (
    <span
      className="navPill"
      aria-hidden="true"
      data-pending={pending || undefined}
    />
  )
}

function MainNavigation({ path }: { path: string }) {
  const active = path.startsWith('/lakeshore/work/') ? '/lakeshore/work' : path
  const row = useRef<HTMLElement>(null)
  const previous = useRef<HTMLSpanElement | null>(null)

  const sync = useCallback(() => {
    if (!row.current) return
    const next =
      row.current.querySelector<HTMLSpanElement>('.navPill[data-pending]') ??
      row.current.querySelector<HTMLSpanElement>('a[aria-current] .navPill')
    const last = previous.current
    previous.current = next
    if (!last || last === next) return

    // Read the glass where it actually is before interrupting a move.
    // The links stay still and supply the final geometry at every width.
    const from = last.getBoundingClientRect()
    last.getAnimations?.().forEach((animation) => animation.cancel())
    if (
      !next?.animate ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return

    const to = next.getBoundingClientRect()
    if (!from.width || !to.width) return
    const delta = from.left + from.width / 2 - (to.left + to.width / 2)
    const distance = Math.abs(delta)
    const stretch = Math.min(distance * 0.32, to.width * 0.42)
    const midWidth = Math.min(
      (from.width + to.width) / 2 + stretch,
      to.width * 1.55,
    )
    next.animate(
      [
        {
          transform: `translateX(${delta}px) scale(${from.width / to.width}, ${from.height / to.height})`,
        },
        {
          transform: `translateX(${delta / 2}px) scale(${midWidth / to.width}, 0.95)`,
        },
        { transform: 'translateX(0) scale(1)' },
      ],
      {
        id: 'lakeshore-nav',
        duration: Math.min(460, 320 + distance * 0.55),
        easing: 'cubic-bezier(0.3, 0.04, 0.2, 1)',
      },
    )
  }, [])
  useLayoutEffect(sync, [path, sync])

  return (
    <nav ref={row} aria-label="Main" className="frost">
      {nav.map(([title, url]) => (
        <Link
          key={title}
          href={'/lakeshore' + url}
          transitionTypes={
            path === '/lakeshore' + url ? ['in-page'] : undefined
          }
          aria-current={active === '/lakeshore' + url ? 'page' : undefined}
        >
          <NavPill sync={sync} />
          {title}
        </Link>
      ))}
    </nav>
  )
}

function PageFade({ children }: { children: ReactNode }) {
  const path = usePathname()
  const page = useRef<HTMLDivElement>(null)
  const lastPath = useRef(path)
  useLayoutEffect(() => {
    if (lastPath.current === path) return
    lastPath.current = path
    const el = page.current
    if (
      !el?.animate ||
      ('startViewTransition' in document &&
        el.style.getPropertyValue('view-transition-name')) ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    const fade = el.animate([{ opacity: 0 }, { opacity: 1 }], {
      id: 'lakeshore-enter',
      duration: 210,
      easing: 'ease-out',
    })
    return () => fade.cancel()
  }, [path])

  return (
    <ViewTransition
      name="lakeshore-page"
      default="none"
      update={{ default: 'auto', 'in-page': 'none' }}
    >
      <div ref={page}>{children}</div>
    </ViewTransition>
  )
}

export function Lakeshore({ children }: { children: ReactNode }) {
  const path = usePathname()
  const root = useRef<HTMLDivElement>(null)
  const engine = useRef<ReturnType<typeof mountWaterfront> | null>(null)
  const attach = useCallback(
    (renderer: ReturnType<typeof mountWaterfront> | null) => {
      engine.current = renderer
    },
    [],
  )
  const controller = useRef<ReturnType<typeof createTwilight> | null>(null)
  const follow = useCallback(
    (draw: (pose: Sun, edge: number) => void) =>
      controller.current?.follow(draw),
    [],
  )
  const [now, setNow] = useState<number | null>(null)
  const [choice, setChoice] = useState<Choice>('auto')
  const [exploring, setExploring] = useState<Sun | null>(null)
  const glide = useRef(false)
  const explore = useCallback((point: Sun | null, animate = false) => {
    glide.current = animate
    setExploring(point)
  }, [])
  useEffect(() => {
    function update() {
      if (!document.hidden) setNow(Date.now())
    }
    function init() {
      try {
        const saved = sessionStorage.getItem(storeKey)
        const valid = choices.find((p) => p === saved)
        if (valid) setChoice(valid)
      } catch {}
      update()
    }
    const frame = requestAnimationFrame(init)
    const timer = setInterval(update, 15_000)
    document.addEventListener('visibilitychange', update)
    window.addEventListener('pageshow', update)
    return () => {
      cancelAnimationFrame(frame)
      clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
      window.removeEventListener('pageshow', update)
    }
  }, [])
  const day = useMemo(() => (now ? torontoDay(now) : null), [now])
  const activeChoice = exploring ? null : choice
  const sun = useMemo(
    () =>
      exploring ??
      (now && day
        ? choice === 'auto'
          ? sceneSun(day, now)
          : presetSun(day, choice)
        : null),
    [exploring, choice, now, day],
  )
  const light = sun?.phase ?? 'daylight'
  useLayoutEffect(() => {
    const el = root.current!
    const palettes = lights.map((name) => {
      el.dataset.light = name
      const css = getComputedStyle(el)
      return Object.fromEntries(
        paletteKeys.map((k) => [k, css.getPropertyValue('--' + k).trim()]),
      )
    })
    el.dataset.light = 'daylight'
    const applied = new Set<string>()
    const driver = createTwilight(
      palettes,
      (
        base: number,
        pose: Sun | null,
        dusk: Parameters<ReturnType<typeof mountWaterfront>['update']>[2],
      ) => {
        el.dataset.light = dusk && dusk.depth >= 0.46 ? 'night' : lights[base]
        if (dusk) {
          el.style.setProperty(
            '--warm-ink',
            dusk.daylight ? dusk.colours.nib : dusk.warm.nib,
          )
          el.style.setProperty(
            '--night-weight',
            (100 * dusk.depth).toFixed(2) + '%',
          )
          for (const [name, colour] of Object.entries(dusk.colours)) {
            el.style.setProperty('--' + name, colour)
            applied.add(name)
          }
        } else {
          el.style.removeProperty('--warm-ink')
          el.style.removeProperty('--night-weight')
          for (const name of applied) el.style.removeProperty('--' + name)
          applied.clear()
        }
        engine.current?.update(base, pose, dusk)
      },
    )
    controller.current = driver
    return () => {
      driver.destroy()
      el.style.removeProperty('--warm-ink')
      el.style.removeProperty('--night-weight')
      for (const name of applied) el.style.removeProperty('--' + name)
      controller.current = null
    }
  }, [])
  const ready = useRef(false)
  useLayoutEffect(() => {
    if (!day || !sun) return
    controller.current?.update(
      day,
      sun,
      ready.current && (!exploring || glide.current),
      activeChoice === 'auto',
    )
    ready.current = true
  }, [day, sun, exploring, path, activeChoice])
  function select(key: Choice) {
    if (key === 'auto') setNow(Date.now())
    explore(null)
    setChoice(key)
    try {
      if (key === 'auto') sessionStorage.removeItem(storeKey)
      else sessionStorage.setItem(storeKey, key)
    } catch {}
  }
  const cv = path === '/lakeshore/cv'
  const contact = path === '/lakeshore/contact'
  return (
    <Context.Provider
      value={{
        now,
        choice: activeChoice,
        sun,
        light,
        select,
        explore,
        attach,
        follow,
      }}
    >
      <div className="lake" ref={root} id="lake-top">
        <header className="shoreNav">
          <Link
            className="sj"
            href="/lakeshore"
            aria-label="Stephen Joly home"
            transitionTypes={path === '/lakeshore' ? ['in-page'] : undefined}
          >
            SJ
          </Link>
          <MainNavigation path={path} />
          <div className="navTools">
            {path !== '/lakeshore' && <LightingMenu />}
            <Link
              className={cv || contact ? 'pill solid' : 'pill frost'}
              href={
                cv
                  ? '/files/Stephen%20Joly%20-%20Resume.pdf'
                  : contact
                    ? '#contact-top'
                    : '/lakeshore/contact'
              }
              aria-current={contact ? 'page' : undefined}
              transitionTypes={contact ? ['in-page'] : undefined}
              prefetch={cv ? false : undefined}
              download={cv || undefined}
              aria-label={cv ? 'Résumé PDF' : 'Get in touch'}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
                strokeLinecap="round"
                aria-hidden="true"
              >
                {cv ? (
                  <path d="M5 17v3h14v-3M12 3v12M7 10l5 5 5-5" />
                ) : (
                  <>
                    <rect x="2.5" y="5" width="19" height="14" rx="2" />
                    <path d="m4 7 8 5 8-5" />
                  </>
                )}
              </svg>
              <span>{cv ? 'Résumé PDF' : 'Get in touch'}</span>
            </Link>
          </div>
        </header>
        <PageFade>
          <main>{children}</main>
          <footer className="lakeWidth">
            {!contact && (
              <Link className="pill solid" href="/lakeshore/contact">
                Send a message
              </Link>
            )}
            {socialProfiles
              .filter((p) => p.label !== 'X')
              .map((p) => (
                <a href={p.href} key={p.label}>
                  {p.label} ↗
                </a>
              ))}
            <Link
              href="#lake-top"
              transitionTypes={['in-page']}
              className="frost pill"
            >
              Back to top
            </Link>
            <div className="siteHistory">
              <Link href={siteHistory[0].href} prefetch={false}>
                <HistoryIcon />
                See the history of my personal website
              </Link>
            </div>
          </footer>
        </PageFade>
      </div>
    </Context.Provider>
  )
}

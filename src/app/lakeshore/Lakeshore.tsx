'use client'

import {
  createContext,
  useState,
  useEffect,
  useRef,
  useContext,
  useMemo,
  type ReactNode,
} from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { lights, solar, type Light, type Choice, type Sun } from './solar'
import { mountWaterfront } from './waterfront'
import { socialProfiles } from '@/lib/socialProfiles'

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
  now: number | null
  choice: Choice | null
  sun: Sun | null
  light: Light
  select: (p: Choice) => void
  explore: (p: Sun | null) => void
}
const Context = createContext<Lighting | null>(null)
export function useLight() {
  const state = useContext(Context)
  if (!state) throw Error('Lighting must be inside Lakeshore')
  return state
}

export function Waterfront({ animated = false }: { animated?: boolean }) {
  const { light, sun } = useLight()
  const canvas = useRef<HTMLCanvasElement>(null)
  const engine = useRef<ReturnType<typeof mountWaterfront> | null>(null)
  useEffect(() => {
    if (!canvas.current) return
    const renderer = mountWaterfront(canvas.current, animated)
    engine.current = renderer
    return () => {
      renderer.destroy()
      engine.current = null
    }
  }, [animated])
  useEffect(() => {
    engine.current?.update(lights.indexOf(light), sun)
  }, [light, sun])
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
  ['Work', '/work'],
  ['Lately', '/lately'],
  ['CV', '/cv'],
]
export function Lakeshore({ children }: { children: ReactNode }) {
  const path = usePathname()
  const [now, setNow] = useState<number | null>(null)
  const [choice, setChoice] = useState<Choice>('auto')
  const [exploring, explore] = useState<Sun | null>(null)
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
  const live = useMemo(() => (now ? solar(now) : null), [now])
  const activeChoice = exploring ? null : choice
  const sun = exploring ?? (choice === 'auto' ? live : null)
  const light = sun?.phase ?? (choice === 'auto' ? 'daylight' : choice)
  function select(key: Choice) {
    explore(null)
    setChoice(key)
    try {
      if (key === 'auto') sessionStorage.removeItem(storeKey)
      else sessionStorage.setItem(storeKey, key)
    } catch {}
  }
  const cv = path === '/lakeshore/cv'
  return (
    <Context.Provider
      value={{ now, choice: activeChoice, sun, light, select, explore }}
    >
      <div className="lake" data-light={light} id="lake-top">
        <header className="shoreNav">
          <Link className="sj" href="/lakeshore" aria-label="Stephen Joly home">
            SJ
          </Link>
          <nav aria-label="Main" className="frost">
            {nav.map(([title, url]) => (
              <Link
                key={title}
                href={'/lakeshore' + url}
                aria-current={path === '/lakeshore' + url ? 'page' : undefined}
              >
                {title}
              </Link>
            ))}
          </nav>
          <div className="navTools">
            {path !== '/lakeshore' && <LightingMenu />}
            <a
              className="pill frost"
              href={cv ? '/files/Stephen%20Joly%20-%20Resume.pdf' : '/contact'}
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
            </a>
          </div>
        </header>
        <main>{children}</main>
        <footer className="lakeWidth">
          <Link className="pill solid" href="/contact">
            Send a message
          </Link>
          {socialProfiles
            .filter((p) => p.label !== 'X')
            .map((p) => (
              <a href={p.href} key={p.label}>
                {p.label} ↗
              </a>
            ))}
          <a href="#lake-top" className="frost pill">
            Back to top
          </a>
        </footer>
      </div>
    </Context.Provider>
  )
}

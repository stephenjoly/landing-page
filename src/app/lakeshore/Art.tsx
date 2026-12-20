import Image from 'next/image'
import airport from '@/images/work/airport.webp'
import inbox from '@/images/work/social-knowledge.png'

export function AirportArt() {
  return (
    <Image
      src={airport}
      alt=""
      sizes="(max-width: 940px) 100vw, 900px"
      placeholder="blur"
      loading="eager"
    />
  )
}

// Opaque ink on a constant backdrop keeps the figure visible at dusk.
export function MatchArt() {
  return (
    <div className="matchPrint" aria-hidden="true">
      <svg
        viewBox="0 0 600 300"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        {Array.from({ length: 36 }, (_, i) => {
          const t = i / 35
          const d = `M-20 ${65 + t * 226} C 85 ${-45 + t * 355} 122 ${158 + t * 65} 245 ${180 + t * 64} S 410 ${165 - t * 178} 620 ${25 + t * 212}`
          return (
            <path
              key={i}
              d={d}
              stroke={i % 7 === 0 ? '#ffe2bc' : '#a4e5ff'}
              strokeWidth={i % 7 === 0 ? 1.25 : 0.85}
              opacity={0.28 + 0.55 * t}
            />
          )
        })}
      </svg>
      <span>
        90<em>%</em>
      </span>
    </div>
  )
}

export function ReportArt() {
  return (
    <div className="timePrint" aria-hidden="true">
      <svg viewBox="-150 -150 300 300" fill="none">
        <g stroke="#523121">
          {Array.from({ length: 120 }, (_, i) => (
            <path
              key={i}
              transform={`rotate(${i * 3})`}
              opacity={i % 10 === 0 ? 1 : 0.5}
              strokeWidth={i % 10 === 0 ? 1.65 : 0.7}
              d={i % 10 === 0 ? 'M0 -123V-102' : 'M0 -123V-117'}
            />
          ))}
          <circle r="92" opacity=".4" strokeWidth=".7" />
          <path d="M0 0V-92A92 92 0 0 1 92 0Z" fill="#fff8e6" stroke="none" />
          <path d="M0 -136V0" strokeDasharray="2 3" strokeWidth="1.4" />
          <path d="M-14 -2H0L136 0L0 2H-14Z" fill="#122d4f" stroke="none" />
          <circle r="6" fill="#122d4f" stroke="none" />
        </g>
      </svg>
      <span>15 sec</span>
    </div>
  )
}

export function LibraryArt() {
  return (
    <Image
      className="archivePrint"
      src={inbox}
      placeholder="blur"
      alt=""
      sizes="(max-width: 940px) 100vw, 900px"
    />
  )
}

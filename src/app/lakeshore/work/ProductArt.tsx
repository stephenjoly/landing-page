import Image from 'next/image'
import inbox from '@/images/work/social-knowledge.png'
import rules from '@/images/work/traefik.png'
import market from '@/images/work/market-call.png'

const screens = {
  archive: {
    image: inbox,
    alt: 'Social Knowledge inbox with sample saved clips, search and topic filters',
  },
  rules: {
    image: rules,
    alt: 'Traefik dashboard with eight example addresses, their services and validation status',
  },
  market: {
    image: market,
    alt: 'Market Call Tracker showing a fictional guest, top picks, past picks and a searchable episode record',
  },
}
type Screen = keyof typeof screens

export function ProductFigure({
  product,
  children,
}: {
  product: Screen
  children: React.ReactNode
}) {
  const { image, alt } = screens[product]
  return (
    <figure className="archiveFigure">
      <a
        href={image.src}
        target="_blank"
        rel="noopener"
        aria-label="Open the full-size image in a new tab"
      >
        <Image src={image} alt={alt} sizes="(max-width: 612px) 95vw, 576px" />
      </a>
      <figcaption>{children} Select the image to enlarge it.</figcaption>
    </figure>
  )
}

function ScreenArt({ product }: { product: Screen }) {
  return (
    <div className={'softwarePrint print-' + product}>
      <Image
        src={screens[product].image}
        alt=""
        placeholder="blur"
        sizes="(max-width: 700px) 95vw, 440px"
      />
    </div>
  )
}
export function ArchiveArt() {
  return <ScreenArt product="archive" />
}
export function RulesArt() {
  return <ScreenArt product="rules" />
}
export function MarketArt() {
  return <ScreenArt product="market" />
}

// Shared artwork and working example. Keeping the shapes in one coordinate
// system lets the small cover and the interactive slide line up identically.
export function JolifyArt() {
  return (
    <div className="softwarePrint print-jolify" aria-hidden="true">
      <svg viewBox="0 0 640 340" fill="none">
        <rect x="64" y="26" width="512" height="288" rx="10" fill="#fffaf1" />
        <path d="M96 69h448M96 267h448" stroke="#e5daca" />
        <g fill="#833f22" fontSize="13" fontWeight="600" letterSpacing="2">
          <text x="96" y="55">
            JOLIFY
          </text>
          <text x="544" y="55" textAnchor="end">
            01 / 03
          </text>
        </g>
        <g className="slideShape">
          <path d="M110 231a63 63 0 0 1 126 0z" fill="#ef6429" />
          <path d="M110 168a63 63 0 0 1 126 0z" fill="#fcb742" />
          <path d="M110 231a63 63 0 0 1 63-63v63" fill="#a3331f" />
        </g>
        <g className="slideShape">
          <rect
            x="257"
            y="105"
            width="126"
            height="126"
            rx="63"
            fill="#184371"
          />
          <path d="M257 168a63 63 0 0 1 126 0z" fill="#508bc6" />
          <path d="M320 105a63 63 0 0 1 0 126z" fill="#72cacc" />
        </g>
        <g className="slideShape">
          <path d="M404 231V105h126z" fill="#f69e43" />
          <path d="M404 231l126-126v126z" fill="#ed6321" />
          <path d="M404 231l63-63 63 63z" fill="#ae3319" />
        </g>
        <g className="slideGuides" stroke="#2574cc" strokeWidth="1.7">
          <path strokeDasharray="5 4" d="M82 168h476M82 231h476" />
          {[110, 257, 404].map((x) => (
            <g key={x} transform={'translate(' + x + ' 105)'}>
              <rect width="126" height="126" />
              {[0, 126].flatMap((a) =>
                [0, 126].map((b) => (
                  <circle key={a + '-' + b} cx={a} cy={b} r="4" fill="white" />
                )),
              )}
            </g>
          ))}
          <path
            d="M506 201l14 45 7-13 13 16 7-6-14-15 15-4z"
            fill="#14283e"
            stroke="white"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </g>
        <g fill="#954326">
          <circle cx="100" cy="291" r="4" />
          <circle cx="114" cy="291" r="4" opacity=".4" />
          <circle cx="128" cy="291" r="4" opacity=".25" />
        </g>
      </svg>
    </div>
  )
}

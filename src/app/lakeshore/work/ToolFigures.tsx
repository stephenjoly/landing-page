// Small editorial illustrations for the tools without a public product screen.
// Use fictional examples throughout, including file names and branch names.
function Snapshots() {
  return (
    <svg
      viewBox="0 0 640 248"
      role="img"
      aria-label="Three dated backup folders point to the same unchanged file"
    >
      <rect width="640" height="248" fill="#163e64" />
      <path
        d="M140 126v24q0 18 20 18h320q20 0 20-18v-24M320 126v68"
        stroke="#a9e2ff"
        fill="none"
        strokeWidth="2"
        strokeDasharray="4 5"
      />
      {['Mon 01', 'Tue 02', 'Wed 03'].map((day, i) => (
        <g key={day} transform={'translate(' + (78 + i * 180) + ' 40)'}>
          <path
            d="M0 9Q0 0 9 0h36l14 12h55q10 0 10 10v60q0 10-10 10H10Q0 92 0 82Z"
            fill="#3888cb"
          />
          <rect x="9" y="22" width="106" height="54" fill="#e0f7ff" rx="5" />
          <rect y="29" width="124" height="67" rx="9" fill="#91dbfb" />
          <text x="62" y="70" fill="#173963" textAnchor="middle" fontSize="20">
            {day}
          </text>
        </g>
      ))}
      <rect x="236" y="182" width="168" height="44" rx="12" fill="#f6fcff" />
      <text x="320" y="211" textAnchor="middle" fill="#173963" fontSize="19">
        notes.txt
      </text>
    </svg>
  )
}

function Staging() {
  return (
    <svg
      viewBox="0 0 640 248"
      role="img"
      aria-label="Two branches of a project lead to separate staging previews"
    >
      <rect width="640" height="248" fill="#d8ece6" />
      <path
        d="M0 124h86c56 0 50-56 110-56h444M86 124c56 0 50 56 110 56h444"
        stroke="#267665"
        strokeWidth="5"
        fill="none"
      />
      <circle
        cx="86"
        cy="124"
        fill="#fcf6e6"
        stroke="#267665"
        strokeWidth="6"
        r="15"
      />
      {['feature-a', 'feature-b'].map((name, i) => (
        <g key={name} transform={'translate(184 ' + (28 + i * 112) + ')'}>
          <rect x="0" y="17" width="153" height="44" rx="22" fill="#195b53" />
          <text x="76" y="46" fill="#edfff8" textAnchor="middle" fontSize="20">
            {name}
          </text>
          <rect x="223" width="150" height="80" rx="12" fill="#fff" />
          <path d="M223 18h150" stroke="#d3e5e6" />
          {[234, 242, 250].map((x) => (
            <circle key={x} cx={x} cy="10" r="2.5" fill="#61a39e" />
          ))}
          <rect
            x={i ? 317 : 233}
            y="29"
            width="46"
            height="40"
            rx="5"
            fill={i ? '#67c6af' : '#edb359'}
          />
          <path
            transform={i ? 'translate(-55 0)' : undefined}
            d="M288 37h68m-68 11h52m-52 11h38"
            stroke="#aac7c8"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  )
}

function Dough() {
  return (
    <svg
      viewBox="0 0 640 248"
      role="img"
      aria-label="One kilogram of dough divided into four 250 gram portions"
    >
      <rect width="640" height="248" fill="#f7cb83" />
      <g transform="rotate(-10 145 124)">
        <circle cx="145" cy="124" r="97" fill="#f5a54c" />
        <circle cx="145" cy="124" r="83" fill="#d5522e" />
        <circle cx="145" cy="124" r="77" fill="#ffe3a9" />
        {[0, 90, 180, 270].map((turn) => (
          <g key={turn} transform={'rotate(' + turn + ' 145 124)'}>
            <circle cx="174" cy="78" r="17" fill="#dd5936" />
            <circle cx="199" cy="107" r="10" fill="#dd5936" />
            <path d="M164 106q-16-2-9-21 17 6 9 21" fill="#267458" />
            <path d="M145 124V27" stroke="#fff6d9" strokeWidth="3" />
          </g>
        ))}
      </g>
      <g fill="#783411" textAnchor="middle">
        <text x="438" y="92" fontSize="31">
          4 × 250 g
        </text>
        <path d="M312 118h250" stroke="#bb6c30" />
        <text x="438" y="174" fontSize="42" fontWeight="600">
          1 kg
        </text>
      </g>
    </svg>
  )
}

function IndexFiles() {
  return (
    <svg
      viewBox="0 0 640 248"
      role="img"
      aria-label="Local sessions organized into separate Markdown files for each project"
    >
      <rect width="640" height="248" fill="#4a4786" />
      {['website', 'calculator'].map((name, i) => (
        <g key={name} transform={'translate(' + (49 + i * 280) + ' 34)'}>
          <rect width="262" height="180" rx="14" fill="#fcfbff" />
          <path d="M0 52h262" stroke="#dbd7f3" />
          <path d="M22 17h12l6 5h14v15H22Z" fill="#756aba" />
          <text x="66" y="34" fontSize="20" fill="#31275e">
            {name}
          </text>
          <text
            x="22"
            y="87"
            fontSize="18"
            fontFamily="monospace"
            fill="#413273"
          >
            codex-sessions.md
          </text>
          {[111, 130, 149].map((y, n) => (
            <g key={y}>
              <circle cx="27" cy={y} r="4" fill="#938ae3" />
              <path
                d={'M43 ' + y + 'h' + (182 - ((n + i) % 3) * 32)}
                stroke="#c6c2eb"
                strokeWidth="6"
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>
      ))}
    </svg>
  )
}

function CaptureGroup() {
  return (
    <svg
      viewBox="0 0 640 248"
      role="img"
      aria-label="Three related screenshots grouped together for review"
    >
      <rect width="640" height="248" fill="#b7ddf4" />
      <rect
        x="33"
        y="34"
        width="574"
        height="180"
        rx="23"
        fill="#d5eeff"
        stroke="#5897cb"
        strokeWidth="2"
        strokeDasharray="5 6"
      />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={'translate(' + (54 + 183 * i) + ' 60)'}>
          <rect width="166" height="128" rx="10" fill="#fff" />
          <path
            d="M10 26h146v91H10z"
            fill={['#ffe0c9', '#bdeaf3', '#7f98d5'][i]}
          />
          <circle cx={122 - i * 38} cy={67 - i * 7} r="14" fill="#fff5c2" />
          <path d="M10 91q44-34 80-9t66 4v31H10z" fill="#356896" />
          <path d="M10 98q40 13 65-1t81-4v24H10z" fill="#224773" />
          {[14, 22, 30].map((x) => (
            <circle key={x} cx={x} cy="13" r="2.6" fill="#74a5cb" />
          ))}
        </g>
      ))}
    </svg>
  )
}

const sketches: Record<string, React.ComponentType> = {
  'backup-agent': Snapshots,
  'deploy-wizard': Staging,
  'pizza-calculator': Dough,
  'codex-session-indexer': IndexFiles,
  'screenshot-sense': CaptureGroup,
}
export function ToolFigure({ slug }: { slug: string }) {
  const Drawing = sketches[slug]
  return Drawing ? (
    <figure className="toolFigure">
      <Drawing />
    </figure>
  ) : null
}

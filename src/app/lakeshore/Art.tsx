export function MatchArt() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 520 260"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="match-sky" x1="0" y1="1" x2="1" y2="0">
          <stop stopColor="var(--nib)"></stop>
          <stop offset="1" stopColor="var(--aquaInk)"></stop>
        </linearGradient>
        <path
          id="match-curve"
          d="M-50 42C91 186 180 -110 294 37S493 125 562 68"
        ></path>
      </defs>
      <rect width="520" height="260" fill="url(#match-sky)"></rect>
      <g stroke="var(--water)" strokeWidth=".9" fill="none" opacity=".34">
        <use
          href="#match-curve"
          transform="translate(0 -62) rotate(-9 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 -53) rotate(-8.33 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 -44) rotate(-7.66 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 -35) rotate(-6.99 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 -26) rotate(-6.32 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 -17) rotate(-5.65 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 -8) rotate(-4.9799999999999995 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 1) rotate(-4.31 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 10) rotate(-3.6399999999999997 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 19) rotate(-2.9699999999999998 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 28) rotate(-2.3 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 37) rotate(-1.63 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 46) rotate(-0.9599999999999991 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 55) rotate(-0.28999999999999915 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 64) rotate(0.3800000000000008 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 73) rotate(1.0500000000000007 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 82) rotate(1.7200000000000006 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 91) rotate(2.3900000000000006 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 100) rotate(3.0600000000000005 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 109) rotate(3.7300000000000004 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 118) rotate(4.4 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 127) rotate(5.07 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 136) rotate(5.74 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 145) rotate(6.41 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 154) rotate(7.080000000000002 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 163) rotate(7.75 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 172) rotate(8.420000000000002 260 130)"
        ></use>
        <use
          href="#match-curve"
          transform="translate(0 181) rotate(9.09 260 130)"
        ></use>
      </g>
      <text
        x="260"
        y="173"
        textAnchor="middle"
        fill="var(--white)"
        style={{
          font: 'italic 470 142px var(--lake-serif)',
          letterSpacing: '-.065em',
        }}
      >
        90%
      </text>
    </svg>
  )
}
export function AirportArt() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 520 260"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id="runway-glass"
          width="15"
          height="15"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 0V15M7.5 0V15M0 0H15"
            stroke="var(--plate)"
            strokeWidth="1"
            opacity=".66"
          ></path>
        </pattern>
        <linearGradient id="runway-haze" x1="0" x2=".2" y2="1">
          <stop stopColor="var(--skyLight)"></stop>
          <stop offset="1" stopColor="var(--firstLight)"></stop>
        </linearGradient>
      </defs>
      <path fill="url(#runway-haze)" d="M0 0H520V260H0Z"></path>
      <circle cx="347" cy="109" r="62" fill="var(--goldHarbour)"></circle>
      <g stroke="var(--white)" strokeWidth="1.4" fill="none">
        <path
          d="M-5 64H190M41 58H254M304 138H551M256 142H430M88 130H200"
          opacity=".7"
        ></path>
        <path d="M-30 193Q170 164 367 75" strokeWidth="2.2"></path>
        <path d="M-50 215Q165 172 362 79"></path>
      </g>
      <g fill="var(--nib)" transform="translate(355 82) rotate(-23)">
        <path d="M-45 1l-10-15 5-1 16 10h25l-19-32 7 1L12-5 36-4Q49-4 52 1Q49 3 38 4L11 5 -26 34 -33 34 -9 5 -33 4 -45 10 -49 9 -43 3Z"></path>
        <rect x="-11" y="-20" width="13" height="5" rx="2"></rect>
        <rect x="-13" y="16" width="13" height="5" rx="2"></rect>
      </g>
      <g stroke="var(--inkHour)" strokeWidth="1.5">
        <path
          d="M0 215L135 172H400L527 210V260H0Z"
          fill="var(--dayHarbour)"
        ></path>
        <rect
          x="0"
          y="208"
          width="520"
          height="45"
          fill="url(#runway-glass)"
        ></rect>
        <path
          d="M129 219L-30 233 253 172H440L547 207Z"
          fill="var(--white)"
        ></path>
        <path
          d="M0 222L244 178H450L520 202V256H0Z"
          fill="url(#runway-glass)"
        ></path>
        <path d="M147 248L155 89H177L185 248" fill="var(--lakePaper)"></path>
        <path d="M170 91L175 244H185L176 91" fill="var(--plate)"></path>
        <path
          d="M149 109H183V103L172 87H157L149 103Z"
          fill="var(--lakesky)"
        ></path>
        <path d="M141 97H191L198 76H134Z" fill="var(--harbour)"></path>
        <path
          d="M141 96L134 78H199L192 96Z"
          fill="url(#runway-glass)"
          stroke="var(--dayHarbour)"
        ></path>
        <path d="M134 78H199L188 72H144Z" fill="var(--linen)"></path>
        <path
          d="M155 71V65H174V71M160 66V29M165 65V48M187 73V51M142 75V59"
          fill="none"
        ></path>
        <path
          d="M134 100H199M146 105H186M141 84H191M0 245H520M0 251H520"
          fill="none"
        ></path>
      </g>
      <path
        d="M0 228L207 188H520V194H214L0 234Z"
        fill="var(--nib)"
        opacity=".8"
      ></path>
    </svg>
  )
}
export function ReportArt() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 520 260"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="timehaze">
          <stop stopColor="var(--linen)"></stop>
          <stop offset="1" stopColor="var(--water)"></stop>
        </radialGradient>
        <g id="time-mark" stroke="var(--harbour)" strokeWidth="1.4">
          <path d="M0 -86V-76M9 -85V-81M18 -84V-80M26.6 -82V-78M35 -79L33 -75"></path>
        </g>
      </defs>
      <rect width="520" height="260" fill="url(#timehaze)"></rect>
      <g stroke="var(--plate)" fill="none" opacity=".4">
        <path d="M0 135L140 71 231 109 348 48 434 89 550 40"></path>
        <path d="M0 146L140 80 231 118 348 62 434 100 550 50"></path>
        <path d="M0 157L140 89 231 127 348 76 434 111 550 60"></path>
        <path d="M0 168L140 98 231 136 348 90 434 122 550 70"></path>
        <path d="M0 179L140 107 231 145 348 104 434 133 550 80"></path>
        <path d="M0 190L140 116 231 154 348 118 434 144 550 90"></path>
        <path d="M0 201L140 125 231 163 348 132 434 155 550 100"></path>
        <path d="M0 212L140 134 231 172 348 146 434 166 550 110"></path>
      </g>
      <g transform="translate(260 139)">
        <path
          d="M-7 -92V-113H7V-92M-17 -110V-121H17V-110Z"
          fill="var(--plate)"
        ></path>
        <circle
          r="100"
          fill="var(--linen)"
          stroke="var(--harbour)"
          strokeWidth="3"
        ></circle>
        <circle r="93" stroke="var(--plate)" fill="none"></circle>
        <path d="M0 -88A88 88 0 0 1 88 0H0Z" fill="var(--goldHarbour)"></path>
        <use href="#time-mark" transform="rotate(0)"></use>
        <use href="#time-mark" transform="rotate(30)"></use>
        <use href="#time-mark" transform="rotate(60)"></use>
        <use href="#time-mark" transform="rotate(90)"></use>
        <use href="#time-mark" transform="rotate(120)"></use>
        <use href="#time-mark" transform="rotate(150)"></use>
        <use href="#time-mark" transform="rotate(180)"></use>
        <use href="#time-mark" transform="rotate(210)"></use>
        <use href="#time-mark" transform="rotate(240)"></use>
        <use href="#time-mark" transform="rotate(270)"></use>
        <use href="#time-mark" transform="rotate(300)"></use>
        <use href="#time-mark" transform="rotate(330)"></use>
        <path d="M-15 0L74 -2V2L-15 0" fill="var(--nib)"></path>
        <circle r="5" fill="var(--nib)"></circle>
        <text
          textAnchor="middle"
          y="43"
          style={{ font: 'italic 500 30px var(--lake-serif)' }}
          fill="var(--nib)"
        >
          15 sec
        </text>
      </g>
    </svg>
  )
}
export function LibraryArt() {
  return (
    <div className="libraryArt" aria-hidden="true">
      <div>
        <strong>Social Knowledge</strong>
        <span>⌕　Search transcripts</span>
        {['Open source tools', 'Speech to text', 'Local AI'].map((t, i) => (
          <div key={t}>
            <i style={{ backgroundPosition: i * 40 + '% center' }} />
            {t}
            <small>↗</small>
          </div>
        ))}
      </div>
    </div>
  )
}

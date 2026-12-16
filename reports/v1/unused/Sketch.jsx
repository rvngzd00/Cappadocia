import { useTable, useLang, Go, Guests, Icon } from './ui'
const repeat = (n, render) => Array.from({ length: n }, (_, i) => render(i))
function Weave() {
  return (
    <defs>
      <pattern id="threads" width="3" height="3" patternUnits="userSpaceOnUse">
        <path d="M0 0h3M0 0v3" stroke="#7f482d" opacity=".17" strokeWidth=".55" />
      </pattern>
      <pattern id="etch" width="4" height="4" patternUnits="userSpaceOnUse">
        <path d="M0 4 4 0" stroke="#75432c" strokeWidth=".75" />
      </pattern>
      <g id="flower" fill="currentColor">
        {repeat(8, (i) => (
          <path key={i} transform={'rotate(' + i * 45 + ')'} d="M0 -3 -3 -8 0 -13 3 -8Z" />
        ))}
        <circle r="2.3" />
      </g>
      <pattern id="border" width="14" height="26" patternUnits="userSpaceOnUse">
        <path fill="#f3d9b2" d="M7 1 13 7 7 13 1 7ZM7 14 12 19 7 24 2 19Z" />
        <path d="M7 4 10 7 7 10 4 7Z" fill="#993b23" />
        <circle cx="7" cy="19" r="2" fill="#502d1e" />
      </pattern>
      <g id="tile">
        <path d="M0 -51 9 -42H5l12 12h-5l12 12h-5L37 0 19 18h5L12 30h5L5 42h4L0 51" fill="#efd4ab" />
        <path d="M0 -44 8 -34H4l11 12h-5L29 0 10 22h5L4 34h4L0 44" fill="#592f20" />
        <path d="M0 -33 5 -26H2L23 0 2 26h3L0 33" fill="#eac498" />
        <path d="M0 -25 18 0 0 25" fill="#a64025" />
        <path
          d="M15 -43 34 -24v12L28 -18v-6l-12 -12 4 10h-3l-5 -12ZM15 43 34 24v-12L28 18v6l-12 12 4-10h-3l-5 12Z"
          fill="#f4d1a2"
        />
      </g>
      <g id="kilim">
        <g transform="translate(42 60)">
          <use href="#tile" />
          <use href="#tile" transform="scale(-1 1)" />
          <use href="#flower" color="#f4d8ac" />
          {[-1, 1].map((n) => (
            <g key={n} transform={'scale(1 ' + n + ')'}>
              <path fill="#e3b27e" d="M0 -55 6 -60H-6Z" />
              {[-1, 1].map((s) => (
                <use
                  href="#flower"
                  key={s}
                  transform={'translate(' + s * 27 + ' -48) scale(.8)'}
                  color="#f7d8a6"
                />
              ))}
            </g>
          ))}
        </g>
      </g>
      <g id="fork" fill="#f9e9cf" strokeWidth="1.5" strokeLinejoin="round">
        <path d="M-7 -74 -7 -42Q-7 -38 -3 -34L-2 -31 -5 66Q0 77 5 66L2 -31 3 -34Q7 -38 7 -42V-74L4 -48 2 -74 0 -48 -2 -74 -4 -48Z" />
        <path d="M0 -25 1 65 -1 65Z" strokeWidth=".7" />
      </g>
      <g id="knife" strokeWidth="1.5" fill="#f9e9cf">
        <path d="M4 -75Q-7 -70 -7 -8L-1 -5 -5 67Q0 75 5 67Z" />
        <path d="M-3 -10Q-3 -55 2 -67M0 1 1 65 -1 65Z" fill="none" strokeWidth=".8" />
      </g>
      <g id="place" stroke="#724027" fill="none">
        <circle r="87" cx="2" cy="4" fill="url(#etch)" strokeWidth=".85" />
        <circle r="87" fill="#fff6e5" strokeWidth="2" />
        <circle r="83" strokeWidth="1" />
        <circle r="79" stroke="#a44b2e" strokeWidth="2" strokeDasharray="1 3" />
        <circle r="75" strokeWidth=".9" />
        <circle r="62" strokeWidth="1.5" />
        <circle r="59" strokeWidth=".8" />
        <path d="M-53 2a54 54 0 0 0 54 51M-49 14a50 50 0 0 0 33 34" strokeWidth=".7" />
        <g stroke="none" color="#aa492d">
          {repeat(24, (i) => (
            <use
              key={i}
              href="#flower"
              transform={'rotate(' + i * 15 + ') translate(0 -68.5) scale(.37)'}
            />
          ))}
        </g>
        <use href="#fork" x="-109" />
        <use href="#knife" x="108" />
        <g transform="translate(109 -117)">
          <circle r="29" cx="2" cy="2" fill="url(#etch)" />
          <circle r="29" fill="#fcf1da" strokeWidth="1.7" />
          <circle r="26" />
          <circle r="18" strokeWidth="1.3" />
          {repeat(16, (i) => (
            <path key={i} transform={'rotate(' + i * 22.5 + ')'} d="M0 -19 0 -25" strokeWidth=".75" />
          ))}
          <path d="M-12 -6Q-15 2 -11 8 M11 -8Q14 -4 13 2" />
        </g>
      </g>
    </defs>
  )
}
function Setting({ n, index }) {
  const angle = (index * 360) / n
  const a = (angle * Math.PI) / 180
  const scale = n <= 2 ? 1 : n === 3 ? 0.61 : n === 4 ? 0.59 : 2.48 / n
  const x = 330 - (n < 3 ? 178 : 216) * Math.cos(a),
    y = 252 - (n < 3 ? 0 : 137) * Math.sin(a)
  return (
    <use
      href="#place"
      transform={'translate(' + x + ' ' + y + ') rotate(' + (90 + angle) + ') scale(' + scale + ')'}
    />
  )
}
export default function Sketch() {
  const {
      state: { guests },
    } = useTable(),
    { t } = useLang()
  return (
    <figure className="sketch">
      <svg viewBox="0 0 660 510" aria-hidden="true">
        <Weave />
        <g stroke="#865137" fill="none">
          <ellipse cx="330" cy="260" rx="322" ry="209" fill="url(#etch)" />
          <ellipse cx="330" cy="252" rx="322" ry="209" strokeWidth="2" fill="#f5e5cc" />
          <ellipse cx="330" cy="252" rx="315" ry="202" fill="url(#threads)" strokeWidth="1.2" />
          <ellipse cx="330" cy="252" rx="309" ry="196" strokeDasharray="4 4" />
        </g>
        <path fill="#9d4026" d="M260 12h140v480H260Z" />
        {repeat(4, (i) => (
          <use key={i} href="#kilim" x="288" y={12 + i * 120} />
        ))}
        {[260, 400].map((x, i) => (
          <g key={x} transform={'translate(' + x + ' 0) scale(' + (i ? -1 : 1) + ' 1)'}>
            <path stroke="#f0c89a" strokeWidth="2" d="M4 12V492M22 12V492M26 12V492" />
            <path fill="url(#border)" d="M6 12h14v480H6Z" />
          </g>
        ))}
        <path fill="url(#threads)" d="M260 12h140v480H260Z" />
        {repeat(47, (i) => (
          <path
            key={i}
            stroke="#8e4328"
            strokeWidth="1.45"
            d={'M' + (261 + i * 3) + ' 11l-1 -9m1 491 1 10'}
          />
        ))}
        {repeat(guests, (i) => (
          <Setting key={i} n={guests} index={i} />
        ))}
      </svg>
      <figcaption>
        <span className="sr">{t('table.diagram')}</span>
        <Guests />
        <Go className="inline" page="table">
          {t('nav.table')}
          <Icon name="arrow" />
        </Go>
      </figcaption>
    </figure>
  )
}

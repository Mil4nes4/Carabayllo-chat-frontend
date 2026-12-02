import type { ReactNode } from 'react'

import { LineArt } from './LineArt'
import { svg } from './svg-path'
import { MototaxiTrim, TownscapeBackdrop, TownscapeDetail, WheelSpokes } from './TownscapeDetail'

const GROUND = 168

type HouseKind = 'gable' | 'flat' | 'two-storey'

// [x, ancho, alto, tipo]: techo a dos aguas, azotea con fierros o dos pisos.
const HOUSES: readonly (readonly [number, number, number, HouseKind])[] = [
  [18, 44, 34, 'flat'],
  [66, 40, 46, 'two-storey'],
  [112, 38, 30, 'gable'],
  [156, 46, 40, 'flat'],
  [206, 34, 28, 'gable'],
  [246, 42, 52, 'two-storey'],
  [452, 40, 38, 'flat'],
  [498, 36, 30, 'gable'],
  [540, 46, 50, 'two-storey'],
  [592, 40, 34, 'flat'],
  [638, 36, 28, 'gable'],
  [680, 34, 42, 'flat'],
]

function house([x, w, h, kind]: (typeof HOUSES)[number], key: number): ReactNode[] {
  const top = GROUND - h
  const parts: ReactNode[] = [
    <path key="walls" className="t" d={svg`M${x} ${GROUND} V${top} H${x + w} V${GROUND}`} />,
  ]
  if (kind === 'gable') {
    parts.push(
      <path
        key="roof"
        className="t"
        d={svg`M${x - 3} ${top} L${x + w / 2} ${top - 14} L${x + w + 3} ${top}`}
      />,
    )
  }
  if (kind === 'flat') {
    parts.push(
      <path key="rods" className="t" d={svg`M${x + 4} ${top} v-6 M${x + w - 4} ${top} v-6`} />,
    )
  }
  if (kind === 'two-storey') {
    parts.push(<path key="floor" className="t suave" d={svg`M${x} ${top + h / 2} H${x + w}`} />)
    parts.push(
      <path
        key="rods"
        className="t"
        d={svg`M${x + 4} ${top} v-5 M${x + w / 2} ${top} v-5 M${x + w - 4} ${top} v-5`}
      />,
    )
  }
  const rows = kind === 'two-storey' ? [top + 7, top + h / 2 + 6] : [top + 8]
  const perRow = w > 40 ? 2 : 1
  rows.forEach((y, row) => {
    for (let i = 0; i < perRow; i++) {
      const wx = perRow === 1 ? x + w / 2 - 4 : x + 7 + i * (w - 22)
      const lit = i === 0 && x % 3 === 0
      parts.push(
        <path key={svg`w${row}${i}`} className={lit ? 'd' : 't'} d={svg`M${wx} ${y} h8 v8 h-8z`} />,
      )
    }
  })
  parts.push(<path key="door" className="t" d={svg`M${x + w / 2 - 5} ${GROUND} v-12 h10 v12`} />)
  return [<g key={key}>{parts}</g>]
}

function chimneys(): ReactNode[] {
  return HOUSES.filter(([, , , kind]) => kind === 'gable')
    .slice(0, 3)
    .map(([x, w, h]) => {
      const cx = x + w * 0.72
      const cy = GROUND - h - 6
      return (
        <g key={svg`chimney-${x}`}>
          <path className="d" d={svg`M${cx} ${cy + 6} v-6 h5 v6`} />
          <g className="la-smoke" data-static="">
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={cx + 2.5} cy={cy - 3} r={2.4} />
            ))}
          </g>
        </g>
      )
    })
}

function townHall(detailed: boolean): ReactNode {
  const px = 300
  const pw = 140
  const g = GROUND
  return (
    <g>
      <path className="t" d={svg`M${px} ${g} V${g - 54} H${px + pw} V${g}`} />
      <path className="t" d={svg`M${px - 6} ${g - 54} H${px + pw + 6}`} />
      <path className="t" d={svg`M${px + 50} ${g - 54} V${g - 84} H${px + 90} V${g - 54}`} />
      <path
        className="t"
        d={svg`M${px + 44} ${g - 84} L${px + 70} ${g - 102} L${px + 96} ${g - 84}`}
      />
      <circle className="t" cx={px + 70} cy={g - 70} r={8} />
      <path
        className="d la-clock-hand"
        style={{ transformOrigin: svg`${px + 70}px ${g - 70}px` }}
        d={svg`M${px + 70} ${g - 70} V${g - 75}`}
      />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} className="t" d={svg`M${px + 12 + i * 32} ${g - 44} h12 v14 h-12z`} />
      ))}
      <path className="d" d={svg`M${px + 58} ${g} V${g - 18} a12 12 0 0 1 24 0 V${g}`} />
      <path className="t" d={svg`M${px + 70} ${g - 102} V${g - 116}`} />
      <path className="a la-flag" d={svg`M${px + 70} ${g - 116} h14 v8 h-14`} />
      {[294, 446].map((x) => (
        <g key={x}>
          {/* Con detalle, la copa redonda se cambia por follaje en trazos. */}
          {!detailed && <circle className="t" cx={x} cy={g - 14} r={5} />}
          <path className="t" d={svg`M${x} ${g - 9} V${g}`} />
        </g>
      ))}
    </g>
  )
}

/**
 * Siluetas rellenas con el color del fondo: tapan los cerros, los cables y las casitas de las
 * laderas que quedan detrás de cada casa y del Palacio.
 */
function silhouettes(): string {
  let d = ''
  for (const [x, w, h, kind] of HOUSES) {
    const top = GROUND - h
    d += svg`M${x} ${GROUND} V${top} `
    if (kind === 'gable') d += svg`H${x - 3} L${x + w / 2} ${top - 14} L${x + w + 3} ${top} `
    d += svg`H${x + w} V${GROUND} Z `
  }
  const px = 300
  const pw = 140
  d += svg`M${px} ${GROUND} V${GROUND - 54} H${px + 50} V${GROUND - 84} H${px + 44} L${px + 70} ${GROUND - 102} L${px + 96} ${GROUND - 84} H${px + 90} V${GROUND - 54} H${px + pw} V${GROUND} Z `
  d += svg`M${px + 3} ${GROUND - 54} V${GROUND - 59} H${px + 47} V${GROUND - 54} Z M${px + 93} ${GROUND - 54} V${GROUND - 59} H${px + pw - 3} V${GROUND - 54} Z`
  return d
}

const SILHOUETTES = silhouettes()

function river(): string {
  let d = svg`M0 ${GROUND + 30}`
  for (let i = 0; i < 18; i++) d += svg` q20 ${i % 2 ? 5 : -5} 40 0`
  return d
}

function Mototaxi({ detailed }: { detailed: boolean }) {
  const y = GROUND + 9
  return (
    <g className="la-mototaxi" data-static="">
      <g className="la-bounce">
        <path
          fill="var(--paper)"
          d={svg`M3 ${y - 4} V${y - 34} H35 V${y - 13} L46 ${y - 21} H55 V${y - 4} Z`}
        />
        <path
          className="a f"
          d={svg`M4 ${y - 12} V${y - 30} Q4 ${y - 34} 9 ${y - 34} H30 Q34 ${y - 34} 34 ${y - 30} V${y - 12}`}
        />
        <path className="t" d={svg`M4 ${y - 12} H36 L46 ${y - 20} H54`} />
        <path className="t" d={svg`M36 ${y - 12} L44 ${y - 4}`} />
        <path className="t" d={svg`M10 ${y - 26} h16 v8 h-16z`} />
        <path className="t" d={svg`M40 ${y - 22} a3 3 0 1 1 0.1 0`} />
        {detailed && <MototaxiTrim y={y} />}
      </g>
      {[12, 44].map((wx) => (
        <g key={wx} className="la-wheel">
          <circle className="t f" cx={wx} cy={y - 3} r={5} />
          <path className="t" d={svg`M${wx - 5} ${y - 3} H${wx + 5}`} />
          {detailed && <WheelSpokes x={wx} y={y} />}
        </g>
      ))}
    </g>
  )
}

export interface TownscapeProps {
  className?: string | undefined
  /** Se dibuja sola al aparecer (por defecto). Sin esto, la dibuja quien la usa (el recorrido). */
  draw?: boolean | undefined
  /**
   * Detalle fino (rejas, tanques, columnas del Palacio, faroles, juncos…) para verlo de cerca en
   * el recorrido «Cómo funciona». La bienvenida del asistente no lo usa.
   */
  detailed?: boolean | undefined
  /** Trazos que se agregan encima del paisaje (la ruta del recorrido). */
  children?: ReactNode
}

/** Paisaje de Carabayllo: cerros, casas, el palacio municipal, el río Chillón y un mototaxi. */
export function Townscape({ className, draw = true, detailed = false, children }: TownscapeProps) {
  return (
    <LineArt draw={draw} step={0.045} viewBox="0 0 720 210" className={className}>
      <g className="la-sun">
        <circle className="a" cx={640} cy={38} r={13} />
        {Array.from({ length: 8 }, (_, i) => {
          const angle = (i * Math.PI) / 4
          const x1 = 640 + 19 * Math.cos(angle)
          const y1 = 38 + 19 * Math.sin(angle)
          const x2 = 640 + 24 * Math.cos(angle)
          const y2 = 38 + 24 * Math.sin(angle)
          return <path key={i} className="a" d={svg`M${x1} ${y1} L${x2} ${y2}`} />
        })}
      </g>
      {(
        [
          [80, 46, ''],
          [120, 30, 'slow'],
        ] as const
      ).map(([x, y, speed]) => (
        <g key={x} className={speed ? 'la-bird slow' : 'la-bird'} data-static="">
          <g className="la-wing">
            <path className="t" d={svg`M${x} ${y} q5 -5 9 0 q4 -5 9 0`} />
          </g>
        </g>
      ))}

      <path
        className="t suave"
        d="M0 112 C50 84 96 76 150 96 S250 60 320 86 S430 46 510 80 S640 62 720 90"
      />
      <path
        className="t suave"
        d="M0 132 C70 112 130 116 190 126 S330 110 400 122 S560 108 720 124"
      />

      {detailed && <TownscapeBackdrop />}
      <path className="la-mask" d={SILHOUETTES} />

      {HOUSES.flatMap((h, i) => house(h, i))}
      {chimneys()}
      {townHall(detailed)}

      <path className="t" d={svg`M0 ${GROUND} H720`} />
      <path className="t suave" d={svg`M0 ${GROUND + 12} H720`} />
      <path className="d la-river" data-static="" d={river()} />
      <text x={712} y={GROUND + 24} textAnchor="end" fontSize={10} fill="var(--ink-muted)">
        río Chillón
      </text>
      {detailed && <TownscapeDetail />}
      <Mototaxi detailed={detailed} />
      {children}
    </LineArt>
  )
}

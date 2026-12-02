import type { ReactNode } from 'react'

import { LineArt } from './LineArt'
import { svg } from './svg-path'

const WIDTH = 640
const GROUND = 92
const KINDS = [
  'flat',
  'gable',
  'two-storey',
  'flat',
  'gable',
  'flat',
  'two-storey',
  'gable',
] as const

function house(x: number, k: number, parts: ReactNode[]): number {
  const kind = KINDS[k % KINDS.length]
  const w = 30 + ((k * 7) % 12)
  const h = kind === 'two-storey' ? 40 + (k % 3) * 4 : 22 + ((k * 5) % 12)
  const top = GROUND - h
  const window = k % 4 === 1 ? 'd' : k % 4 === 3 ? 'a' : 't'
  parts.push(
    <g key={svg`house-${k}`}>
      <path className="t" d={svg`M${x} ${GROUND} V${top} H${x + w} V${GROUND}`} />
      {kind === 'gable' && (
        <path
          className="t la-roof"
          d={svg`M${x - 3} ${top} L${x + w / 2} ${top - 11} L${x + w + 3} ${top}`}
        />
      )}
      {kind === 'flat' && (
        <path className="t" d={svg`M${x + 4} ${top} v-5 M${x + w - 4} ${top} v-5`} />
      )}
      {kind === 'two-storey' && (
        <path
          className="t"
          d={svg`M${x} ${top + h / 2} H${x + w} M${x + 4} ${top} v-5 M${x + w - 4} ${top} v-5`}
        />
      )}
      <path className={window} d={svg`M${x + w / 2 - 4} ${top + 6} h8 v7 h-8z`} />
    </g>,
  )
  return w
}

// Árboles: redondo, ciprés o palmera pequeña.
function tree(x: number, k: number, parts: ReactNode[]): number {
  const shape = (['round', 'cypress', 'round', 'palm'] as const)[k % 4]
  const g = GROUND
  let crown: ReactNode
  if (shape === 'round') {
    const r = 9 + (k % 2) * 2
    crown = (
      <>
        <circle className="d" cx={x} cy={g - 12 - r} r={r} />
        <path
          className="t"
          d={svg`M${x} ${g} V${g - 12} M${x} ${g - 16} l-4 -4 M${x} ${g - 14} l4 -5`}
        />
      </>
    )
  } else if (shape === 'cypress') {
    crown = (
      <>
        <path
          className="d"
          d={svg`M${x} ${g - 44} C${x + 9} ${g - 34} ${x + 9} ${g - 18} ${x} ${g - 12} C${x - 9} ${g - 18} ${x - 9} ${g - 34} ${x} ${g - 44} Z`}
        />
        <path className="t" d={svg`M${x} ${g} V${g - 12}`} />
      </>
    )
  } else {
    crown = (
      <>
        <path
          className="t"
          d={svg`M${x} ${g} C${x + 1} ${g - 14} ${x - 1} ${g - 26} ${x + 2} ${g - 36}`}
        />
        <path
          className="d"
          d={svg`M${x + 2} ${g - 36} q-10 -2 -15 6 M${x + 2} ${g - 36} q10 -3 15 5 M${x + 2} ${g - 36} q-4 -9 -11 -10 M${x + 2} ${g - 36} q5 -9 12 -9`}
        />
      </>
    )
  }
  parts.push(
    <g key={svg`tree-${k}`} className={k % 2 ? 'la-tree slow' : 'la-tree'}>
      {crown}
    </g>,
  )
  return 22
}

function buildBand(): ReactNode[] {
  const parts: ReactNode[] = []
  const pw = 112
  const px = WIDTH / 2 - pw / 2
  let x = 6
  let k = 0
  let trees = 0
  const row = (limit: number) => {
    while (x + 34 < limit) {
      if (k % 3 === 2) {
        x += 4
        x += tree(x + 9, trees++, parts) - 4
        if (x + 34 >= limit) break
      }
      x += house(x, k++, parts) + 7
    }
  }

  row(px - 30)
  tree(px - 16, trees++, parts)
  const g = GROUND
  parts.push(
    <g key="town-hall">
      <path className="t" d={svg`M${px} ${g} V${g - 46} H${px + pw} V${g}`} />
      <path className="t" d={svg`M${px - 5} ${g - 46} H${px + pw + 5}`} />
      <path className="t" d={svg`M${px + 40} ${g - 46} V${g - 68} H${px + 72} V${g - 46}`} />
      <path
        className="t"
        d={svg`M${px + 35} ${g - 68} L${px + 56} ${g - 82} L${px + 77} ${g - 68}`}
      />
      <path className="t" d={svg`M${px + 56} ${g - 82} V${g - 94}`} />
      <path className="a" d={svg`M${px + 56} ${g - 94} h11 v7 h-11`} />
      <circle className="t" cx={px + 56} cy={g - 57} r={6} />
      {[0, 1, 2, 3].map((j) => (
        <path key={j} className="t" d={svg`M${px + 9 + j * 26} ${g - 38} h10 v11 h-10z`} />
      ))}
      <path className="d" d={svg`M${px + 47} ${g} V${g - 14} a9 9 0 0 1 18 0 V${g}`} />
    </g>,
  )
  tree(px + pw + 16, trees++, parts)
  x = px + pw + 34
  row(WIDTH - 2)
  parts.push(<path key="ground" className="t suave" d={svg`M0 ${g} H${WIDTH}`} />)
  return parts
}

const BAND = buildBand()

/**
 * Banda de casitas y árboles con el palacio municipal al centro. Con `draw={false}` no se dibuja
 * sola: la dibuja quien la usa (el telón de marca).
 */
export function HousesBand({
  className,
  draw = true,
  sweep,
}: {
  className?: string | undefined
  draw?: boolean | undefined
  /** Dibuja de izquierda a derecha en este tiempo (segundos); ver `LineArt`. */
  sweep?: number | undefined
}) {
  return (
    <LineArt
      draw={draw}
      step={0.035}
      delay={0.2}
      sweep={sweep}
      viewBox={svg`0 0 ${WIDTH} 96`}
      className={className}
    >
      {BAND}
    </LineArt>
  )
}

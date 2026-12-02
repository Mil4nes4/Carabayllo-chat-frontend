import type { ReactNode } from 'react'

import { LineArt } from '@/interfaces/illustrations/LineArt'
import { svg } from '@/interfaces/illustrations/svg-path'

const GROUND = 55
// Casitas a lo largo del horizonte: posición, ancho y alto de la pared.
const HOUSES = [
  [40, 18, 20],
  [70, 14, 26],
  [190, 22, 18],
  [222, 16, 24],
  [300, 18, 22],
  [760, 20, 24],
  [796, 16, 18],
  [880, 22, 26],
  [1010, 18, 20],
  [1040, 14, 28],
  [1120, 20, 22],
] as const
const TREES = [120, 150, 400, 470, 700, 930, 1180] as const

/**
 * Horizonte de línea sobre el pie: casitas, árboles y el Palacio Municipal con su bandera ámbar.
 * Se dibuja de izquierda a derecha al entrar en pantalla (LineArt con `sweep`); la bandera ondea
 * unas pocas veces cada vez que el pie se ve (`data-wave` en el pie, ver `r9-pie.css`).
 */
export function FooterSkyline() {
  const parts: ReactNode[] = [<path key="ground" className="t suave" d="M0 55 H1200" />]
  for (const [x, w, h] of HOUSES) {
    parts.push(
      <path
        key={svg`house-${x}`}
        className="t"
        d={svg`M${x} ${GROUND} V${GROUND - h} L${x + w / 2} ${GROUND - h - 8} L${x + w} ${GROUND - h} V${GROUND}`}
      />,
      <path
        key={svg`door-${x}`}
        className="t suave"
        d={svg`M${x + w / 2 - 3} ${GROUND} V${GROUND - 6}`}
      />,
    )
  }
  for (const x of TREES) {
    parts.push(
      <circle key={svg`crown-${x}`} className="t suave" cx={x} cy={46} r={6} />,
      <path key={svg`trunk-${x}`} className="t suave" d={svg`M${x} 52 V${GROUND}`} />,
    )
  }
  return (
    <div className="footer-skyline" aria-hidden="true">
      <LineArt draw sweep={1.4} viewBox="0 -6 1200 62" preserveAspectRatio="xMidYMax meet">
        {parts}
        <path
          className="t"
          d="M540 55 V30 H660 V55 M580 30 V18 H620 V30 M576 18 L600 6 L624 18 M592 55 V42 a8 8 0 0 1 16 0 V55"
        />
        <circle className="t" cx="600" cy="24" r="4" />
        <path className="t" d="M600 6 V-2" />
        <g className="footer-flag">
          <path className="a" d="M600 -2 h10 v5 h-10" />
        </g>
      </LineArt>
    </div>
  )
}

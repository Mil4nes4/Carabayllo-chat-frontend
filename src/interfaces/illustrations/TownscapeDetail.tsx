import type { CSSProperties } from 'react'

import { svg } from './svg-path'

/*
 * Detalle fino del paisaje de Carabayllo, solo para el recorrido «Cómo funciona» (la cámara se
 * acerca hasta casi 2x y las formas simples se notaban). La ilustración de bienvenida del
 * asistente no lo lleva. Todo lo menor usa `.fino` o `.tenue` para que no se vea ruidoso, y la
 * capa baja su opacidad cuando la cámara se aleja.
 */

const GROUND = 168

type HouseKind = 'gable' | 'flat' | 'two-storey'

// Las mismas casas de `Townscape`: [x, ancho, alto, tipo].
const TOWN_HOUSES: readonly (readonly [number, number, number, HouseKind])[] = [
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

const r = (n: number) => Number(n.toFixed(2))

/* ---------- Calle: postes de luz con cables ---------- */

function poles(): string {
  let d = ''
  for (const x of [64, 153, 243, 495, 589, 677]) d += svg`M${x} ${GROUND} V108 M${x - 4} 111 h8 `
  return d
}

const CABLES =
  'M0 114 Q32 117 64 109 Q108 116 153 109 Q198 116 243 109 M495 109 Q542 116 589 109 Q633 116 677 109 Q700 113 720 112'

/* ---------- Casas ---------- */

function waterTank(cx: number, top: number): string {
  return svg`M${cx - 4} ${top} V${top - 6} Q${cx - 4} ${top - 8.5} ${cx} ${top - 8.5} Q${cx + 4} ${top - 8.5} ${cx + 4} ${top - 6} V${top} M${cx - 4} ${top - 3} H${cx + 4} M${cx - 1} ${top - 8.5} v-1 h2 v1 `
}

/** Marco de puerta, rejas y alféizar en ventanas, y lo propio de cada casa. */
function houseDetail(index: number): { lines: string; green: string } {
  const house = TOWN_HOUSES[index]
  if (!house) return { lines: '', green: '' }
  const [x, w, h, kind] = house
  const top = GROUND - h
  const dx = x + w / 2 - 5
  let d = svg`M${dx - 1.5} ${GROUND} v-13.5 h13 v13.5 M${dx + 7.4} 162 h1.2 `
  let green = ''
  const rows = kind === 'two-storey' ? [top + 7, top + h / 2 + 6] : [top + 8]
  const perRow = w > 40 ? 2 : 1
  for (const fy of rows) {
    for (let i = 0; i < perRow; i++) {
      const vx = perRow === 1 ? x + w / 2 - 4 : x + 7 + i * (w - 22)
      d += svg`M${vx + 2.7} ${fy} v8 M${vx + 5.3} ${fy} v8 M${vx - 1} ${fy + 8.8} h10 `
    }
  }
  if (kind === 'gable') {
    // Calaminas del techo (sin macetas en la puerta: las casas van con poco detalle).
    const half = w / 2 + 3
    for (const xi of [x + 5, x + 11, x + w - 5]) {
      d += svg`M${xi} ${top} V${r(top - 14 * (1 - Math.abs(xi - (x + w / 2)) / half) + 1.4)} `
    }
  }
  if (index === 0) {
    // Tendedero con ropa entre los fierros.
    d += svg`M${x + 4} ${top - 5} Q${x + w / 2} ${top - 2.5} ${x + w - 4} ${top - 5} `
    green += svg`M${x + 9} ${top - 4.4} v4 h4 v-4 M${x + 17} ${top - 3.9} l2 4 l2 -4 M${x + 27} ${top - 3.8} v3.5 h3 v-3.5 M${x + 33} ${top - 4.2} v4.5 h4 v-4.5 `
  }
  if (index === 3) d += waterTank(x + w / 2, top) + svg`M${x + 11} ${top + 18.5} h24 v6 h-24 z `
  if (index === 6 || index === 11) d += waterTank(x + w / 2, top)
  if (index === 9) {
    // Tanque y antena.
    d +=
      waterTank(x + 12, top) +
      svg`M${x + w - 12} ${top} V${top - 13} M${x + w - 16} ${top - 11} h8 M${x + w - 15} ${top - 8} h6 `
  }
  if (index === 1) {
    // Escalera exterior al segundo piso.
    d += svg`M${x + 27} ${GROUND} L${x + 38} ${GROUND - 22} H${x + 40} M${x + 27} ${GROUND - 6} L${x + 38} ${GROUND - 28} V${GROUND - 22} `
    for (let i = 1; i < 7; i++)
      d += svg`M${r(x + 27 + (11 * i) / 7)} ${r(GROUND - (22 * i) / 7)} h2.4 `
  }
  if (index === 5) {
    // Tercer piso a medio hacer: muro de ladrillo a medias y fierros más altos.
    d += svg`M${x + 4} ${top} V${top - 7} H${x + 18} V${top} M${x + 4} ${top - 3.5} H${x + 18} M${x + 8} ${top} v-3.5 M${x + 15} ${top} v-3.5 M${x + 11.5} ${top - 3.5} v-3.5 `
    d += svg`M${x + w / 2} ${top - 5} v-3 l1.5 -1 M${x + w - 4} ${top - 5} v-4 l-1.5 -1 `
  }
  if (index === 8) {
    // Balcón con balaustres en el segundo piso.
    d += svg`M${x - 2} ${top + h / 2} V${top + h / 2 - 5.5} H${x + w + 2} V${top + h / 2} `
    for (let xi = x + 2; xi < x + w; xi += 4) d += svg`M${xi} ${top + h / 2 - 5.5} V${top + h / 2} `
  }
  return { lines: d, green }
}

/* ---------- Palacio Municipal y plaza ---------- */

function townHall(): string {
  const px = 300
  const pw = 140
  // Moldura y pilastras con capitel.
  let d = svg`M${px} 118 H${px + pw} `
  for (const cx of [px + 4.5, px + pw - 4.5]) {
    d += svg`M${cx - 1.5} 118 V166 M${cx + 1.5} 118 V166 M${cx - 3} 120.5 h6 M${cx - 3} 164.5 h6 `
  }
  // Balaustrada en la azotea.
  for (const [a, b] of [
    [px + 3, px + 47],
    [px + 93, px + pw - 3],
  ] as const) {
    d += svg`M${a} 109 H${b} `
    for (let xi = a + 2; xi < b; xi += 4) d += svg`M${xi} 109.6 V114 `
  }
  // Ventanas con arco y cruceta.
  for (let i = 0; i < 4; i++) {
    const wx = px + 12 + i * 32
    d += svg`M${wx - 1} 124 a7 4.5 0 0 1 14 0 M${wx + 6} 124 v14 M${wx} 131 h12 M${wx - 1.5} 139.2 h15 `
  }
  // Columnas del pórtico, puerta de dos hojas y escalinata.
  for (const cx of [351, 389])
    d += svg`M${cx - 1.3} 142.5 V164 M${cx + 1.3} 142.5 V164 M${cx - 2.8} 141.5 h5.6 `
  d += svg`M370 ${GROUND} V138 M361 153 h6 v11 h-6 z M373 153 h6 v11 h-6 z M367.6 158 v2 M372.4 158 v2 `
  d += svg`M346 ${GROUND} V166 H394 V${GROUND} M350 166 V164 H390 V166 M354 164 V162 H386 V164 `
  // Torre: marcas del reloj, aguja de la hora, frontón con óculo y remate del asta.
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    const l = i % 3 ? 5.9 : 5.2
    d += svg`M${r(370 + l * Math.sin(a))} ${r(98 - l * Math.cos(a))} L${r(370 + 7 * Math.sin(a))} ${r(98 - 7 * Math.cos(a))} `
  }
  d +=
    'M370 98 l-3.2 -1.9 M352 82 L370 70 L388 82 Z M367.8 77.5 a2.2 2.2 0 1 0 4.4 0 a2.2 2.2 0 1 0 -4.4 0 M368.8 50.6 a1.2 1.2 0 1 0 2.4 0 a1.2 1.2 0 1 0 -2.4 0 '
  return d
}

// Faroles y bancas de la plaza.
function plaza(): string {
  let d = ''
  for (const fx of [334, 398]) {
    d += svg`M${fx} ${GROUND} V146 M${fx - 2.5} 146 h5 l-1 -4.5 h-3 z M${fx} 141.5 v-1.5 M${fx - 1.5} ${GROUND} h3 `
  }
  for (const bx of [310, 416]) {
    d += svg`M${bx} 164 h14 M${bx + 1} 164 v4 M${bx + 13} 164 v4 M${bx} 160.5 h14 M${bx + 1} 160.5 v3.5 M${bx + 13} 160.5 v3.5 `
  }
  return d
}

/* ---------- Calle y río ---------- */

function curb(): string {
  let d = svg`M0 ${GROUND + 2.2} H720 `
  for (let x = 12; x < 720; x += 18) d += svg`M${x} ${GROUND} v2.2 `
  return d
}

function stones(): string {
  let d = ''
  for (const x of [24, 138, 232, 318, 404, 522, 606]) {
    d += svg`M${x} 189 q1.2 -3 3.6 -3 q2.4 .2 3 3 z M${x + 7} 189 q.8 -2 2.2 -2 q1.4 0 2 2 z `
  }
  return d
}

function reedsAndRipples(): string {
  let d = ''
  for (const x of [74, 186, 282, 460, 568]) {
    d += svg`M${x} 190 q-1 -5 -3.5 -8 M${x + 1} 190 q0 -6 .6 -10 M${x + 2} 190 q1 -4 4 -7 `
  }
  for (let x = 30; x < 700; x += 46) d += svg`M${x} 207 q2.5 -1.6 5 0 q2.5 1.6 5 0 `
  return d
}

/* ---------- Capa de detalle ---------- */

const HOUSE_DETAILS = TOWN_HOUSES.map((_, index) => houseDetail(index))
const LAYER = {
  poles: poles(),
  townHall: townHall(),
  plaza: plaza(),
  curb: curb(),
  stones: stones(),
  water: reedsAndRipples(),
}

function Label({ x, y, size, children }: { x: number; y: number; size: number; children: string }) {
  return (
    <text
      x={x}
      y={y}
      className="la-label"
      textAnchor="middle"
      fontSize={size}
      style={{ '--p': (x / 720).toFixed(3) } as CSSProperties}
    >
      {children}
    </text>
  )
}

/**
 * Detalle del fondo (postes y cables). Va detrás de las siluetas de las casas para que sus líneas
 * no se vean a través de las fachadas. Los cerros quedan lisos, sin rayas ni casitas.
 */
export function TownscapeBackdrop() {
  return (
    <g className="la-detail">
      <path className="t fino" d={LAYER.poles} />
      <path className="t tenue" d={CABLES} />
    </g>
  )
}

/** Capa de detalle que va entre el paisaje y el mototaxi. */
export function TownscapeDetail() {
  const bodega = TOWN_HOUSES[3]
  return (
    <g className="la-detail">
      {HOUSE_DETAILS.map(({ lines, green }, index) => (
        <g key={index}>
          <path className="t fino" d={lines} />
          {green && <path className="d fino" d={green} />}
        </g>
      ))}
      {bodega && (
        <Label x={bodega[0] + 23} y={GROUND - bodega[2] + 23.7} size={4.2}>
          BODEGA
        </Label>
      )}
      <path className="t fino" d={LAYER.townHall} />
      <Label x={370} y={112.2} size={3.6}>
        MUNICIPALIDAD
      </Label>
      <path className="t fino" d={LAYER.plaza} />
      <path className="t tenue" d={LAYER.curb} />
      <path className="t fino" d={LAYER.stones} />
      <path className="d fino" d={LAYER.water} />
    </g>
  )
}

/** Flecos y franjas del toldo, conductor, faro, placa y guardabarro del mototaxi. */
export function MototaxiTrim({ y }: { y: number }) {
  let fringe = svg`M4 ${y - 30} H34 M4 ${y - 30}`
  for (let i = 0; i < 8; i++) fringe += ' q1.875 2.2 3.75 0'
  return (
    <>
      <path
        className="t fino"
        d={
          fringe +
          svg` M12 ${y - 34} v4 M20 ${y - 34} v4 M28 ${y - 34} v4 M55 ${y - 17} h2 v3 h-2 M3 ${y - 10} h-2 v-4 h2 M38.5 ${y - 5} a6 6 0 0 1 11 0`
        }
      />
      <path
        className="t"
        d={svg`M40 ${y - 19} Q38.5 ${y - 16} 39 ${y - 12} M39.6 ${y - 16.5} L45.5 ${y - 20}`}
      />
    </>
  )
}

/** Rayos de una rueda del mototaxi. */
export function WheelSpokes({ x, y }: { x: number; y: number }) {
  return (
    <path
      className="t fino"
      d={svg`M${x} ${y - 8} V${y + 2} M${x - 3.5} ${y - 6.5} L${x + 3.5} ${y + 0.5} M${x + 3.5} ${y - 6.5} L${x - 3.5} ${y + 0.5} M${x - 1.3} ${y - 3} a1.3 1.3 0 1 0 2.6 0 a1.3 1.3 0 1 0 -2.6 0`}
    />
  )
}

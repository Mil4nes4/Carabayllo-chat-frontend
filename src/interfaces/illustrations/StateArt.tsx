// Generado a partir del prototipo de interfaz (ilustraciones de estados y páginas de ayuda).
import { cx } from '@/interfaces/components/ui/cx'

import { useDrawerOpening } from './drawer'
import { LineArt } from './LineArt'

/** Espera: la lupa recorre los documentos. */
export function SearchingDocumentsArt({ className }: { className?: string }) {
  return (
    <LineArt draw viewBox="0 0 118 64" className={className}>
      <path className="t f" d="M10 12 H38 L44 18 V58 H10 Z" />
      <path className="t la-line" data-static="" d="M16 26 H38 M16 32 H34" />
      <path className="t f" d="M44 8 H72 L78 14 V54 H44 Z" />
      <path className="t la-line l2" data-static="" d="M50 22 H72 M50 28 H68" />
      <path className="t f" d="M78 12 H106 L112 18 V58 H78 Z" />
      <path className="t la-line l3" data-static="" d="M84 26 H106 M84 32 H100" />
      <g className="la-magnifier" data-static="">
        <circle className="d" cx="26" cy="38" r="8" fill="var(--paper)" fillOpacity=".55" />
        <path className="d" d="M32 44 L38 50" />
      </g>
    </LineArt>
  )
}

/**
 * Búsqueda sin resultados: un archivador cuyo cajón de arriba se abre al acercar el cursor
 * (con táctil, al verse) y del que sale una polilla. Decorativo.
 */
export function EmptyDrawerArt({ className }: { className?: string }) {
  const drawer = useDrawerOpening()
  return (
    <div ref={drawer} aria-hidden="true" className={cx('la-cabinet', className)}>
      <LineArt draw viewBox="0 0 220 140" className="block h-auto w-full">
        <path className="t" d="M30 134 H190" />
        <path className="t f" d="M70 30 H150 V134 H70 Z" />
        <path className="t suave" d="M78 38 H142 V66 H78 Z" />
        <path className="t" d="M78 72 H142 V100 H78 Z M78 106 H142 V128 H78 Z" />
        <path className="d" d="M102 86 H118 M102 117 H118" />
        <g className="la-cabinet-drawer">
          <path className="t la-cabinet-front" d="M78 38 H142 V66 H78 Z" />
          <path className="d" d="M102 52 H118" />
        </g>
        <g className="la-cabinet-moth">
          <g transform="translate(150 34)">
            {/* El aleteo va en un grupo: en el trazo pisaría la animación que lo dibuja. */}
            <g className="la-cabinet-wing">
              <path className="t" d="M0 0 C-5 -7 -11 -3 -7 2 Z" strokeWidth="1.2" />
            </g>
            <g className="la-cabinet-wing">
              <path className="t" d="M0 0 C5 -7 11 -3 7 2 Z" strokeWidth="1.2" />
            </g>
            <path className="a" d="M0 -2 V3" strokeWidth="1.4" />
          </g>
        </g>
        <path className="a la-cabinet-dust" d="M162 22 l3 -5 M168 26 l5 -2" strokeWidth="1.4" />
      </LineArt>
    </div>
  )
}

/** Sin conexión: el cable entre dos edificios está cortado. */
export function DisconnectedArt({ className }: { className?: string }) {
  return (
    <LineArt draw viewBox="0 0 220 130" className={className}>
      <path className="t" d="M6 124 H214" />
      <path
        className="t"
        d="M16 124 V54 H58 V124 M24 64 h8 v8 h-8z M40 64 h8 v8 h-8z M24 82 h8 v8 h-8z M40 82 h8 v8 h-8z M32 124 v-14 h10 v14"
      />
      <path className="t" d="M30 54 V40 M30 40 l-6 -6 M30 40 l6 -6" />
      <path
        className="t"
        d="M162 124 V44 H204 V124 M170 54 h8 v8 h-8z M186 54 h8 v8 h-8z M170 72 h8 v8 h-8z M186 72 h8 v8 h-8z M178 124 v-14 h10 v14"
      />
      <path className="t" d="M190 44 V30 M190 30 l-6 -6 M190 30 l6 -6" />
      <path className="t la-cable-a" d="M36 40 C62 62 84 70 100 72" />
      <path className="t la-cable-b" d="M184 30 C156 54 134 66 120 70" />
      <g className="la-spark">
        <path className="d" d="M106 64 l4 6 l-5 2 l5 7" />
        <path className="d" d="M113 62 l2 -5 M117 70 l5 -1" />
      </g>
    </LineArt>
  )
}

/** Página no encontrada: un poste con letreros. */
export function SignpostArt({ className }: { className?: string }) {
  return (
    <LineArt draw viewBox="0 0 220 130" className={className}>
      <path className="t" d="M6 124 H214" />
      <path className="t suave" d="M10 96 C50 78 90 80 120 92 S190 84 214 90" />
      <path className="t" d="M110 124 V30" />
      <g className="la-sign">
        <path className="t f" d="M72 34 H140 L150 44 L140 54 H72 Z" />
        <path className="d" d="M84 44 H130" />
      </g>
      <g className="la-sign" style={{ animationDelay: '-1.5s' }}>
        <path className="t f" d="M148 64 H80 L70 74 L80 84 H148 Z" />
        <path className="d" d="M92 74 H136" />
      </g>
      <circle className="t" cx="36" cy="104" r="12" />
      <circle className="t" cx="46" cy="96" r="8" />
      <path className="t" d="M38 116 V124" />
      <path className="t" d="M168 124 V104 L182 94 L196 104 V124" />
    </LineArt>
  )
}

/** Palacio Municipal. */
export function TownHallArt({ className }: { className?: string }) {
  return (
    <LineArt draw viewBox="0 0 300 92" className={className}>
      <path className="t" d="M6 88 H294" />
      <path className="t" d="M90 88 V44 H210 V88" />
      <path className="t" d="M130 44 V22 H170 V44 M126 22 L150 8 L174 22" />
      <circle className="t" cx="150" cy="31" r="6" />
      <path
        className="d la-clock-hand"
        data-static=""
        d="M150 31 V27"
        style={{ transformOrigin: '150px 31px' }}
      />
      <path
        className="t"
        d="M98 54 h10 v10 h-10z M114 54 h10 v10 h-10z M176 54 h10 v10 h-10z M192 54 h10 v10 h-10z"
      />
      <path className="t" d="M140 88 V64 a10 10 0 0 1 20 0 V88" />
      <path className="t" d="M150 8 V0" />
      <path className="d la-flag" d="M150 0 h12 v6 h-12" />
      <circle className="t suave" cx="50" cy="74" r="12" />
      <path className="t suave" d="M50 86 V88" />
      <circle className="t suave" cx="250" cy="74" r="12" />
      <path className="t suave" d="M250 86 V88" />
    </LineArt>
  )
}

/** Estadio Ricardo Palma. */
export function StadiumArt({ className }: { className?: string }) {
  return (
    <LineArt draw viewBox="0 0 300 92" className={className}>
      <path className="t" d="M6 88 H294" />
      <path className="t" d="M70 88 V52 C110 38 190 38 230 52 V88" />
      <path className="t" d="M70 62 C110 50 190 50 230 62" />
      <path className="t" d="M84 52 V24 M216 52 V24" />
      <path className="d" d="M78 24 h12 M210 24 h12 M80 18 l4 6 l4 -6 M212 18 l4 6 l4 -6" />
      <path className="t" d="M136 88 V70 H164 V88" />
      <path className="t suave" d="M96 76 h20 M184 76 h20" />
    </LineArt>
  )
}

/** Paso 1: preguntar con tus palabras. */
export function AskStepArt({ className }: { className?: string }) {
  return (
    <LineArt draw viewBox="0 0 120 80" className={className}>
      <path
        className="t"
        d="M14 14 H82 a8 8 0 0 1 8 8 V44 a8 8 0 0 1 -8 8 H40 L26 64 V52 H22 a8 8 0 0 1 -8 -8 Z"
      />
      <path className="t" d="M28 28 H74 M28 38 H62" />
      <g className="la-bubble">
        <path
          className="d f"
          d="M70 40 H104 a6 6 0 0 1 6 6 V60 a6 6 0 0 1 -6 6 H100 V74 L90 66 H70 a6 6 0 0 1 -6 -6 V46 a6 6 0 0 1 6 -6 Z"
        />
        <circle cx="78" cy="53" r="1.8" fill="var(--brand-glow)" />
        <circle cx="87" cy="53" r="1.8" fill="var(--brand-glow)" />
        <circle cx="96" cy="53" r="1.8" fill="var(--brand-glow)" />
      </g>
    </LineArt>
  )
}

/** Paso 2: revisar las fuentes. */
export function SourcesStepArt({ className }: { className?: string }) {
  return (
    <LineArt draw viewBox="0 0 120 80" className={className}>
      <path className="t" d="M30 8 H74 L84 18 V72 H30 Z" />
      <path className="t" d="M74 8 V18 H84" />
      <path className="t" d="M40 30 H74 M40 40 H74 M40 50 H62" />
      <circle className="d f" cx="84" cy="58" r="13" />
      <path className="d la-check" data-static="" d="M78 58 l4 4 l8 -8" />
    </LineArt>
  )
}

/** Paso 3: presentar en la Municipalidad. */
export function PresentStepArt({ className }: { className?: string }) {
  return (
    <LineArt draw viewBox="0 0 120 80" className={className}>
      <path className="t" d="M6 76 H114" />
      <path className="t" d="M24 76 V36 H96 V76" />
      <path className="t" d="M44 36 V22 H76 V36 M40 22 L60 10 L80 22" />
      <path className="t" d="M50 76 V56 H70 V76" />
      <path className="t" d="M32 46 h8 v8 h-8z M80 46 h8 v8 h-8z" />
      <path className="d la-flag" d="M60 10 V2 M60 2 h9 v5 h-9" />
    </LineArt>
  )
}

/** Línea de tiempo: el TUPA, la Ordenanza 530 y la 535. */
export function ValidityTimelineArt({ className }: { className?: string }) {
  return (
    <LineArt viewBox="0 0 640 120" className={className}>
      <path className="t" d="M30 92 H610" />
      <path className="t" d="M120 86 V98 M330 86 V98 M540 86 V98" />
      <text x="120" y="114" textAnchor="middle" fontSize="12" fill="var(--ink-muted)">
        2024
      </text>
      <text x="330" y="114" textAnchor="middle" fontSize="12" fill="var(--ink-muted)">
        abril 2026
      </text>
      <text x="540" y="114" textAnchor="middle" fontSize="12" fill="var(--ink-muted)">
        julio 2026
      </text>
      <g>
        <path className="t f" d="M96 18 H138 L146 26 V76 H96 Z" />
        <text x="121" y="54" textAnchor="middle" fontSize="12" fill="currentColor">
          TUPA
        </text>
      </g>
      <g>
        <path className="t f" d="M306 18 H348 L356 26 V76 H306 Z" />
        <text x="331" y="54" textAnchor="middle" fontSize="12" fill="currentColor">
          530
        </text>
      </g>
      <g className="la-doc-later" data-static="">
        <path className="d f" d="M516 18 H558 L566 26 V76 H516 Z" />
        <text x="541" y="54" textAnchor="middle" fontSize="12" fill="var(--brand-glow)">
          535
        </text>
      </g>
      <path className="t suave" d="M150 48 H296" strokeDasharray="4 5" />
      <g className="la-doc-later" data-static="">
        <path className="d" d="M512 44 C470 26 410 26 362 44" strokeDasharray="5 5" />
        <path className="d" d="M370 36 L362 44 L373 47" />
        <text x="437" y="14" textAnchor="middle" fontSize="11.5" fill="var(--brand-glow)">
          deja sin efecto (por verificar)
        </text>
      </g>
    </LineArt>
  )
}

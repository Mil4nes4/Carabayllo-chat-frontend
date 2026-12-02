import { Check, FileText, Search } from 'lucide-react'
import { useRef } from 'react'

import { useCountUp } from '@/interfaces/hooks/useCountUp'
import { navigate } from '@/interfaces/routing/routes'

import { CHANGE_DEMO, SEARCH_DEMO_QUERY, SOURCE_DEMO } from './home-demos'

/*
 * Mini demostraciones de la franja de la portada. Son decorativas (`aria-hidden` en quien las
 * usa): el texto de cada bloque ya dice lo mismo. El CSS (`.demo-*` en story.css) parte del
 * estado final; con movimiento, `[data-run]` las reproduce desde el principio.
 */

/** «Respuestas con fuente»: la cita [1] se enciende y abre su ficha. */
export function SourceDemo() {
  return (
    <div className="demo demo-source">
      <p className="demo-line">
        {SOURCE_DEMO.name} cuesta <b>{SOURCE_DEMO.fee}</b> <span className="demo-cite">[1]</span>
      </p>
      <div className="demo-card">
        <FileText size={15} strokeWidth={1.8} />
        <span>TUPA 2024 · pág. {SOURCE_DEMO.page}</span>
        <span className="demo-ok">
          <Check size={13} strokeWidth={2.4} />
          Vigente
        </span>
      </div>
    </div>
  )
}

/** «Avisa los cambios»: cae el sello de la Ord. 535 sobre una ficha y se tachan sus datos. */
export function ChangeDemo() {
  return (
    <div className="demo demo-change">
      <div className="demo-sheet">
        <span className="demo-sheet-name">{CHANGE_DEMO.name}</span>
        <span className="demo-row">
          Costo <span className="demo-strike">{CHANGE_DEMO.fee}</span>
        </span>
        <span className="demo-row">
          Plazo <span className="demo-strike">{CHANGE_DEMO.term}</span>
        </span>
        <span className="demo-stamp">Eliminado por la Ord. 535</span>
      </div>
      <p className="demo-after">La Ord. 535 dispone eliminarlo</p>
    </div>
  )
}

/** «268 trámites»: el número cuenta, el buscador escribe solo y aparece un resultado real. */
export function SearchDemo({ total, run }: { total: number; run: boolean }) {
  const shown = useCountUp(total, run)
  const root = useRef<HTMLDivElement>(null)
  return (
    <div
      ref={root}
      className="demo demo-search"
      onClick={() => {
        navigate({ name: 'catalog' }, { origin: root.current })
      }}
    >
      <p className="demo-count">
        <b>{shown}</b> trámites
      </p>
      <div className="demo-box">
        <Search size={15} strokeWidth={1.8} />
        <span className="demo-typed">{SEARCH_DEMO_QUERY}</span>
        <i className="demo-caret" />
      </div>
      <div className="demo-result">
        <span className="demo-result-name">{SOURCE_DEMO.name}</span>
        <span>
          {SOURCE_DEMO.fee} · {SOURCE_DEMO.term}
        </span>
      </div>
    </div>
  )
}

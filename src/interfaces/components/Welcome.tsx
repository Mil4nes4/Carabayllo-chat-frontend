import { FileText, Receipt, ShoppingBasket, Store, type LucideIcon } from 'lucide-react'

import { Isotype } from './ui/Isotype'

interface Suggestion {
  readonly question: string
  readonly icon: LucideIcon
}

const SUGGESTIONS: readonly Suggestion[] = [
  { question: '¿Qué es la licencia provisional de funcionamiento para bodegas?', icon: Store },
  { question: '¿Qué servicios cubren los arbitrios municipales?', icon: Receipt },
  { question: '¿Qué requisitos hay para el comercio ambulatorio?', icon: ShoppingBasket },
  { question: '¿Cómo funciona la mesa de partes virtual de la Municipalidad?', icon: FileText },
]

export function Welcome({ onPick }: { onPick: (question: string) => void }) {
  return (
    <div className="flex flex-1 flex-col overflow-y-auto px-4 py-8">
      <div className="mx-auto my-auto w-full max-w-3xl">
        <Isotype className="mx-auto size-12" />
        <h2 className="mt-6 text-center text-3xl leading-tight font-medium tracking-tight text-balance sm:text-5xl">
          Hola, ¿en qué{' '}
          <span className="from-brand to-brand-glow bg-linear-to-r bg-clip-text text-transparent">
            trámite
          </span>{' '}
          puedo ayudarte?
        </h2>
        <p className="text-ink-muted mx-auto mt-4 max-w-xl text-center text-base text-pretty">
          Consulta requisitos, costos, plazos y pasos de los servicios de la Municipalidad Distrital
          de Carabayllo. Las respuestas se basan en sus documentos oficiales.
        </p>

        <ul className="mt-10 grid gap-3 sm:grid-cols-2">
          {SUGGESTIONS.map(({ question, icon: Icon }) => (
            <li key={question}>
              <button
                type="button"
                onClick={() => {
                  onPick(question)
                }}
                className="rounded-panel bg-sunken hover:bg-line flex h-full w-full items-start gap-3 p-4 text-left text-[0.9375rem] leading-snug transition-colors duration-150"
              >
                <Icon
                  size={20}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="text-brand mt-0.5 shrink-0"
                />
                {question}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

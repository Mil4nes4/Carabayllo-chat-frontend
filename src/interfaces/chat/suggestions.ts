import { FileText, Receipt, ShoppingBasket, Store, type LucideIcon } from 'lucide-react'

export interface Suggestion {
  readonly question: string
  readonly icon: LucideIcon
}

/** Preguntas de ejemplo de la pantalla inicial del asistente. */
export const SUGGESTIONS: readonly Suggestion[] = [
  { question: '¿Qué es la licencia provisional de funcionamiento para bodegas?', icon: Store },
  { question: '¿Qué servicios cubren los arbitrios municipales?', icon: Receipt },
  { question: '¿Qué requisitos hay para el comercio ambulatorio?', icon: ShoppingBasket },
  { question: '¿Cómo funciona la mesa de partes virtual de la Municipalidad?', icon: FileText },
]
